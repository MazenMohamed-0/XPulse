import pytest
from pydantic import ValidationError

from app.core.config import Settings

FAKE_URL = "postgresql+psycopg://user:not-a-real-password@localhost:5432/postgres"


def test_settings_read_environment_variables(monkeypatch):
    monkeypatch.setenv("DATABASE_URL", FAKE_URL)
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")

    settings = Settings(_env_file=None)  # ignore any real .env file

    assert settings.database_url.get_secret_value() == FAKE_URL
    assert "not-a-real-password" not in repr(settings)


def test_settings_fail_when_database_url_is_missing(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.setenv("SUPABASE_URL", "https://example.supabase.co")

    with pytest.raises(ValidationError):
        Settings(_env_file=None)
