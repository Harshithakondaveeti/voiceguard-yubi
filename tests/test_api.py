from fastapi.testclient import TestClient
from src.backend.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_audit_endpoint():
    response = client.post("/api/audit", json={
        "conversation_id": "TEST-1",
        "transcript": "Agent: Hello, how can I help?"
    })
    assert response.status_code == 200
    assert response.json()["status"] == "PASS"
