from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def test_meta_contract_and_openapi():
    client = TestClient(create_app(Settings()))
    assert client.get("/api/v1/meta").json() == {
        "schema_version": "1",
        "mode": "demo",
        "date": "2026-11-09",
        "now": "08.50",
        "horizon": 120,
        "snapshot_label": "Data simulasi",
    }
    assert "/api/v1/meta" in client.get("/openapi.json").json()["paths"]


def test_cors_only_allows_registered_origins():
    client = TestClient(create_app(Settings(frontend_origins=["http://localhost:3000"])))
    for origin, status in [("http://localhost:3000", 200), ("https://unlisted.example", 400)]:
        response = client.options(
            "/api/v1/meta",
            headers={"Origin": origin, "Access-Control-Request-Method": "GET"},
        )
        assert response.status_code == status


def test_demo_reads_preserve_fixture_keys():
    from app.fixtures import SEED
    from app.routers.fixtures import WEB_FIXTURE

    client = TestClient(create_app(Settings(mode="demo")))
    headers = {"X-Demo-Role": "petugas"}
    assert client.get("/api/v1/snapshot").json() == WEB_FIXTURE
    sessions = client.get("/api/v1/sesi/hari-ini", headers=headers).json()
    assert [item["sesi"] for item in sessions] == SEED["sesi"]
    rina = client.get("/api/v1/sesi/s-pd-rina", headers=headers).json()
    assert rina["antrean"] == SEED["antrean_rina"]
    visit = client.get("/api/v1/kunjungan", params={"kode": "KD-4812"}).json()
    assert visit["kunjungan"] == SEED["antrean_rina"][11]
    assert client.get("/api/v1/sesi/hari-ini").status_code == 401
    assert client.get("/api/v1/pengaturan", headers=headers).status_code == 403


def test_live_mode_excludes_demo_snapshot():
    client = TestClient(create_app(Settings(mode="live")))
    assert client.get("/api/v1/snapshot").status_code == 404


def test_remaining_demo_get_fixtures():
    from app.fixtures import SEED
    from app.routers.fixtures import WEB_FIXTURE

    client = TestClient(create_app(Settings(mode="demo")))
    headers = {"X-Demo-Role": "admin"}
    rina = SEED["sesi"][0]
    visits = SEED["antrean_rina"]
    expected = {
        "/session": {"user": None, "role": "admin", "permissions": ["admin"]},
        "/roles": {"roles": ["petugas", "admin"], "permissions": {"petugas": ["petugas"], "admin": ["admin"]}},
        f"/plans/{rina['id']}": {
            "id": rina["id"], "label": rina["dokter"],
            "before": visits, "after": visits, "constraints": [], "reasons": [],
        },
        f"/plans/{rina['id']}/instructions": [],
        "/decisions": [],
        "/audit": [],
        "/pengaturan": WEB_FIXTURE["administrasi"]["pengaturan"],
        "/integrasi": [{"id": "simrs", "status": "fixture", "last_sync": None, "latency_ms": None}],
        "/tindak-lanjut": [p for p in visits if p["status_pesan"] in {"jadwal_ulang", "terkirim"}],
        "/pesan": [{"kode_booking": p["kode_booking"], "status_pesan": p["status_pesan"]} for p in visits],
    }
    for path, payload in expected.items():
        response = client.get("/api/v1" + path, headers=headers)
        assert response.status_code == 200, path
        assert response.json() == payload, path
    assert client.get("/api/v1/audit.csv", headers=headers).content.startswith(b"\xef\xbb\xbfid,")
    assert client.get("/api/v1/events").headers["content-type"].startswith("text/event-stream")


def test_api_error_contract():
    client = TestClient(create_app(Settings(mode="demo")))
    cases = [
        ("/sesi/hari-ini", {}, 401, "UNAUTHENTICATED"),
        ("/pengaturan", {"X-Demo-Role": "petugas"}, 403, "FORBIDDEN"),
        ("/kunjungan?kode=tidak-ada", {}, 404, "NOT_FOUND"),
        ("/kunjungan", {}, 422, "VALIDATION"),
    ]
    for path, headers, status, code in cases:
        response = client.get("/api/v1" + path, headers=headers)
        assert response.status_code == status
        assert response.json()["error"]["code"] == code
        if status == 403:
            assert response.json()["error"]["message"] == "Halaman khusus admin"
        if status == 422:
            assert response.json()["error"]["field"] == "kode"
