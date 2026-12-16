"""Run from backend/: python scripts/check_db.py"""

from sqlalchemy import text

from app.core.db import get_engine

# "with" returns the connection to the pool when the block ends, even after an error.
with get_engine().connect() as connection:
    result = connection.execute(text("SELECT 1")).scalar_one()

print(f"Connected. The database answered: {result}")
