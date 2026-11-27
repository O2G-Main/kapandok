from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def test_meta_contract_and_openapi():
    client = TestClient(create_app(Settings()))
    assert client.get("/api/v1/meta").json() == {
        "schemaVersion": "1",
        "mode": "demo",
        "date": "2026-11-09",
        "now": "08.50",
        "horizon": 120,
        "snapshotLabel": "Data simulasi",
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
