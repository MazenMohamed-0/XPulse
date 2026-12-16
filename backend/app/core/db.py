from functools import lru_cache

from sqlalchemy import Engine, create_engine

from app.core.config import get_settings


@lru_cache
def get_engine() -> Engine:
    """Create the engine once. It opens real connections only when used."""
    return create_engine(
        get_settings().database_url.get_secret_value(),
        # Refuse to connect without encryption.
        connect_args={"sslmode": "require"},
        # Test a pooled connection before reusing it, in case the server closed it.
        pool_pre_ping=True,
    )
