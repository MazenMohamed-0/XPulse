"""Shared test setup. pytest loads this file by itself; tests just name a fixture."""

from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from testcontainers.postgres import PostgresContainer

ALEMBIC_INI = Path(__file__).resolve().parents[1] / "alembic.ini"


@pytest.fixture(scope="session")  # one database for the whole test run
def db_engine():
    # Same major version as Supabase. Leaving the "with" block removes the container.
    with PostgresContainer("postgres:17-alpine", driver="psycopg") as postgres:
        engine = create_engine(postgres.get_connection_url())

        # Build the tables with our real migrations, so tests check those too.
        config = Config(str(ALEMBIC_INI))
        with engine.begin() as connection:
            config.attributes["connection"] = connection
            command.upgrade(config, "head")

        yield engine  # the tests run here
        engine.dispose()


@pytest.fixture
def db_session(db_engine):
    """A session whose changes are thrown away after each test."""
    with db_engine.connect() as connection:
        transaction = connection.begin()
        # "create_savepoint": a commit() in our code stays inside this transaction.
        with Session(connection, join_transaction_mode="create_savepoint") as session:
            yield session
        transaction.rollback()
