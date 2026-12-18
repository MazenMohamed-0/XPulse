from functools import lru_cache
from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/.env, found from this file's location so it works from any folder.
ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    """Each field is filled from the environment variable with the same name."""

    model_config = SettingsConfigDict(env_file=ENV_FILE, extra="ignore")

    # SecretStr shows as ******** if it is ever printed or logged.
    database_url: SecretStr
    supabase_url: str

    @property
    def auth_url(self) -> str:
        """Supabase Auth's address. It is also the "issuer" written in every token."""
        return f"{self.supabase_url.rstrip('/')}/auth/v1"


@lru_cache
def get_settings() -> Settings:
    """Read the settings once, the first time they are needed."""
    return Settings()
