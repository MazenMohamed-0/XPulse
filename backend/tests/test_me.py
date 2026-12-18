"""GET /api/v1/me over HTTP, with our own keys and the throwaway database."""

from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from test_security import PUBLIC_KEY, USER_ID, make_token

from app.core.config import Settings, get_settings
from app.core.db import get_session
from app.deps import get_jwks_client
from app.main import app


class FakeKeys:
    """Stands in for downloading Supabase's public keys."""

    def get_signing_key_from_jwt(self, token):
        return SimpleNamespace(key=PUBLIC_KEY)


@pytest.fixture
def client(db_session):
    test_settings = Settings(
        database_url="unused", supabase_url="https://example.supabase.co", _env_file=None
    )
    # FastAPI calls these instead of the real dependencies.
    app.dependency_overrides[get_settings] = lambda: test_settings
    app.dependency_overrides[get_jwks_client] = lambda: FakeKeys()
    app.dependency_overrides[get_session] = lambda: db_session
    yield TestClient(app)
    app.dependency_overrides.clear()


def get_me(client, token):
    return client.get("/api/v1/me", headers={"Authorization": f"Bearer {token}"})


def test_no_token_gets_401(client):
    response = client.get("/api/v1/me")

    assert response.status_code == 401
    assert response.json()["code"] == "not_authenticated"
    assert response.headers["WWW-Authenticate"] == "Bearer"


@pytest.mark.parametrize(
    "token",
    ["not-even-a-token", make_token(exp=datetime.now(UTC) - timedelta(minutes=1))],
)
def test_bad_token_gets_401(client, token):
    assert get_me(client, token).status_code == 401


def test_valid_token_returns_the_profile(client):
    response = get_me(client, make_token())

    assert response.status_code == 200
    assert response.json()["id"] == str(USER_ID)
    assert response.json()["display_name"] == "Sam"


def test_server_refuses_to_start_without_settings(monkeypatch):
    def missing_settings():
        raise RuntimeError("settings are missing")

    monkeypatch.setattr("app.main.get_settings", missing_settings)

    # "with TestClient(...)" runs the startup code, like a real server does.
    with pytest.raises(RuntimeError), TestClient(app):
        pass


def test_second_request_reuses_the_profile(client):
    duplicate_token = make_token()

    first_response = get_me(client, duplicate_token)
    second_response = get_me(client, duplicate_token)

    assert first_response.json()["created_at"] == second_response.json()["created_at"]

