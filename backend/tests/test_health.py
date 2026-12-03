from app.main import app
from app.routers.health import database_ok


def test_alive_returns_200(client):
    response = client.get("/health/alive")
    assert response.status_code == 200
    assert response.json() == {"status": "alive"}


def test_alive_returns_200_even_when_database_is_down(client):
    app.dependency_overrides[database_ok] = lambda: False
    assert client.get("/health/alive").status_code == 200


def test_ready_returns_200_when_database_is_up(client):
    app.dependency_overrides[database_ok] = lambda: True
    response = client.get("/health/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ready"}


def test_ready_returns_503_when_database_is_down(client):
    app.dependency_overrides[database_ok] = lambda: False
    response = client.get("/health/ready")
    assert response.status_code == 503
    assert response.json()["status"] == "unavailable"
