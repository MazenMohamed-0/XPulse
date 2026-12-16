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


def run_migrations() -> None:
    # Same engine as the app, so the URL and SSL setting live in one place.
    with get_engine().connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)

        # All or nothing: if one step fails, Postgres undoes the whole migration.
        with context.begin_transaction():
            context.run_migrations()


run_migrations()
