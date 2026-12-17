"""Alembic runs this file for every migration command."""

from logging.config import fileConfig

from alembic import context

from app.core.db import get_engine
from app.models import Base

config = context.config

# Use the logging settings from alembic.ini.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# The tables we want. Autogenerate compares these with the real database.
target_metadata = Base.metadata


def migrate(connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)

    # All or nothing: if one step fails, Postgres undoes the whole migration.
    with context.begin_transaction():
        context.run_migrations()


def run_migrations() -> None:
    # Tests pass in a connection to their throwaway database (tests/conftest.py).
    connection = config.attributes.get("connection")
    if connection is not None:
        migrate(connection)
        return

    # From the command line: same engine as the app, so the URL lives in one place.
    with get_engine().connect() as connection:
        migrate(connection)


run_migrations()
