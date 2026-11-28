from fastapi.testclient import TestClient

from app.config import Settings
from app.impact_graph import classify
from app.main import create_app
from app.seed_graph import statements


def test_morning_snapshots():
    before, after = [s["parameters"] for s in statements()]
    assert before["mulai"] == "10.15" and after["mulai"] == "10.45"
    assert len(before["visits"]) == len(after["visits"]) == 22
    sri = next(v["bukti"] for v in after["visits"] if v["kode"] == "KD-4812")
    assert (sri["saran_berangkat"], sri["jam_datang"], sri["perkiraan_dipanggil"]) == (
        "11.21",
        "11.45",
        "12.00",
    )
    assert sri["respons_awal"] == "hadir" and sri["layanan"] == "terjadwal"
    assert not any(classify(v["bukti"], 10)["terdampak"] for v in before["visits"])
    assert classify(sri, 10)["perlu_kabar"]
    assert not classify(dict(sri, selisih_menit=9), 10)["terdampak"]
    assert not classify(dict(sri, layanan="dilayani"), 10)["terdampak"]
    notified = classify(dict(sri, sudah_dikabari=True), 10)
    assert notified["terdampak"] and not notified["perlu_kabar"]


def test_local_route_access_and_snapshot(monkeypatch):
    client = TestClient(create_app(Settings(graph_password="test", database_url=None)))
    path = "/api/v1/sesi/s-pd-rina/dampak"
    headers = {"X-Demo-Role": "petugas"}
    assert client.get(path, params={"snapshot": "sesudah"}).status_code == 401
    assert (
        client.get(path, headers=headers, params={"snapshot": "lain"}).status_code
        == 422
    )
    monkeypatch.setattr("app.impact_graph.transaction", lambda *_: [{"data": []}])
    assert (
        client.get(path, headers=headers, params={"snapshot": "sesudah"}).status_code
        == 404
    )
    disabled = TestClient(create_app(Settings(graph_password=None, database_url=None)))
    assert (
        disabled.get(path, headers=headers, params={"snapshot": "sebelum"}).status_code
        == 404
    )
