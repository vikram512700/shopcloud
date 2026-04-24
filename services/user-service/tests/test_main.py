from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["service"] == "user-service"


def test_create_and_list_users():
    create_response = client.post(
        "/api/v1/users",
        json={"email": "alex@example.com", "full_name": "Alex Rivera"},
    )
    assert create_response.status_code == 201
    payload = create_response.json()
    assert payload["user_id"].startswith("user-")

    list_response = client.get("/api/v1/users")
    assert list_response.status_code == 200
    assert len(list_response.json()) >= 1

