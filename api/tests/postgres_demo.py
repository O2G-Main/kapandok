"""Run against a dedicated migrated database with KAPANDOK_TEST_DATABASE_URL."""

import os
from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.exc import DBAPIError

from app.config import Settings
from app.main import create_app
from app.seed import populate

URL = os.environ["KAPANDOK_TEST_DATABASE_URL"]
ADMIN = {"X-Demo-Role": "admin"}
STAFF = {"X-Demo-Role": "petugas"}
BASE = "/api/v1"
SID = "s-pd-rina"


@pytest.fixture(scope="module")
def api():
    engine = create_engine(URL)
    with engine.begin() as db:
        # Prevent integration runs from resetting the user's demo.
        assert db.scalar(text("SELECT current_database()")).endswith("_test")
        populate(db, reset=True)
    engine.dispose()
    return TestClient(
        create_app(Settings(database_url=URL, auth_secret="test-only-" + str(uuid4())))
    )


def test_seed_and_privacy(api):
    result = api.get(BASE + "/sesi/hari-ini", headers=STAFF).json()
    assert [len(s["antrean"]) for s in result] == [22, 18, 16, 20, 14]
    public = api.get(BASE + "/publik/jadwal").json()
    assert all("alasan" not in s and "antrean" not in s for s in public)
    visit = api.get(BASE + "/kunjungan?kode=KD-4812").json()
    assert (
        visit["kunjungan"]["saran_berangkat"] == "10.51"
        and "alasan" not in visit["sesi"]
    )
    assert api.get(BASE + "/workspace").status_code == 401
    assert api.get(BASE + "/integrasi", headers=STAFF).status_code == 403


def test_demo_twice_and_retry(api):
    for _ in range(2):
        assert api.post(BASE + "/demo/reset", headers=ADMIN).json()["result"]["ok"]
        key = {"Idempotency-Key": str(uuid4())}
        url = BASE + f"/demo/dokter/{SID}/balasan"
        body = {"tombol": "ubah_jam", "menit": 30, "prediksi_mulai": "10.15"}
        with ThreadPoolExecutor(max_workers=2) as pool:
            responses = [
                f.result()
                for f in [
                    pool.submit(api.post, url, json=body, headers=key) for _ in range(2)
                ]
            ]
        assert responses[0].json() == responses[1].json()
        assert responses[0].json()["result"]["prediksi_mulai"] == "10.45"
        updated = api.get(BASE + "/kunjungan?kode=KD-4812").json()["kunjungan"]
        assert [
            updated[k] for k in ("saran_berangkat", "jam_datang", "perkiraan_dipanggil")
        ] == ["11.21", "11.45", "12.00"]
        assert (
            api.post(
                BASE + "/demo/pasien/KD-4812/balasan", json={"tombol": "hadir"}
            ).json()["result"]["status_pesan"]
            == "hadir"
        )
        assert api.post(url, json=body).status_code == 409


def test_plan_decision_and_ack(api):
    api.post(BASE + "/demo/reset", headers=ADMIN).raise_for_status()
    path = BASE + f"/plans/{SID}"
    signal = {
        "sesi_id": SID,
        "jam_resmi": "09.00",
        "penyebab": "operasi",
        "beban_tersisa_menit": 150,
        "kebiasaan_telat": 8,
    }
    prediction = api.post(BASE + "/predict/start", headers=STAFF, json=signal).json()[
        "result"
    ]
    assert "model_versi" in prediction
    assert api.post(path + "/check", headers=STAFF).status_code == 200
    plan = api.post(path + "/solve", headers=STAFF).json()["result"]
    assert len(plan["after"]) == 22
    assert (
        api.post(
            path + "/decision", headers=STAFF, json={"status": "rejected"}
        ).status_code
        == 422
    )
    decision = {"status": "approved", "note": "disetujui"}
    assert api.post(path + "/decision", headers=STAFF, json=decision).status_code == 200
    assert api.post(path + "/decision", headers=STAFF, json=decision).status_code == 409
    instruction = api.get(path + "/instructions", headers=STAFF).json()[0]
    ack = BASE + f"/instructions/{instruction['id']}/ack"
    assert api.post(ack, headers=ADMIN).status_code == 403
    assert api.post(ack, headers=STAFF).status_code == 200
    assert api.post(ack, headers=STAFF).status_code == 409


def test_audit_slot_and_hold(api):
    assert api.post(BASE + "/demo/reset", headers=STAFF).status_code == 403
    slot = api.get(BASE + "/kunjungan/KD-4812/slot").json()[0]["id"]
    body = {"slot_id": slot}
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(
            pool.map(
                lambda code: (
                    api.post(
                        BASE + f"/kunjungan/{code}/jadwal-ulang", json=body
                    ).status_code
                ),
                ["KD-4812", "KD-5466"],
            )
        )
    assert sorted(results) == [200, 409]
    before = len(api.get(BASE + "/audit", headers=STAFF).json())
    api.post(BASE + "/demo/reset", headers=ADMIN).raise_for_status()
    assert len(api.get(BASE + "/audit", headers=STAFF).json()) == before + 1
    for sql in (
        "DELETE FROM audit_log",
        "UPDATE audit_log SET title='ubah'",
        "TRUNCATE audit_log",
    ):
        with pytest.raises(DBAPIError), create_engine(URL).begin() as db:
            db.execute(text(sql))
    assert api.get(BASE + "/audit.csv", headers=ADMIN).content.startswith(
        b"\xef\xbb\xbf"
    )


def test_auth_and_proposal(api):
    secret = str(uuid4())
    demo = TestClient(create_app(Settings(database_url=URL, auth_secret=secret)))
    live = TestClient(
        create_app(Settings(database_url=URL, auth_secret=secret, mode="live"))
    )
    account = {
        "email": f"{uuid4()}@example.invalid",
        "password": str(uuid4()),
        "nama": "Petugas sintesis",
        "peran": "petugas",
    }
    demo.post(BASE + "/pengguna", json=account, headers=ADMIN).raise_for_status()
    assert live.get(BASE + "/meta", headers=ADMIN).status_code == 400
    assert live.get(BASE + "/snapshot").status_code == 404
    token = live.post(BASE + "/auth/login", json=account).json()["result"][
        "access_token"
    ]
    headers = {"Authorization": "Bearer " + token}
    assert live.get(BASE + "/session", headers=headers).json()["role"] == "petugas"
    assert live.get(BASE + "/integrasi", headers=headers).status_code == 403
    plan = demo.post(
        BASE + "/asisten/usulan",
        headers=STAFF,
        json={"jenis": "kirim_ulang", "kode": ["KD-4812"]},
    ).json()["result"]
    url = BASE + f"/asisten/usulan/{plan['id']}"
    assert demo.post(url + "/konfirmasi", headers=ADMIN).status_code == 409
    assert demo.post(url + "/konfirmasi", headers=STAFF).status_code == 200
    assert demo.post(url + "/batal", headers=STAFF).status_code == 200
    for adapter in ("fhir", "csv"):
        assert (
            demo.post(BASE + f"/integrasi/{adapter}/sync", headers=ADMIN).json()[
                "result"
            ]["jumlah_resource"]
            == 190
        )
