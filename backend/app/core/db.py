from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session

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


def get_session() -> Iterator[Session]:
    """One database session for each request, closed when the request ends."""
    with Session(get_engine()) as session:
        yield session
