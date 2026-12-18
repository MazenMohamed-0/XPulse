from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.v1 import health, me
from app.core.config import get_settings
from app.core.errors import register_error_handlers


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Code before "yield" runs once, when the server starts."""
    get_settings()  # stop now, with a clear message, if .env is incomplete
    yield


app = FastAPI(title="XPulse API", lifespan=lifespan)
register_error_handlers(app)

# Every route lives under /api/v1 (see docs/plan.md, "API style").
app.include_router(health.router, prefix="/api/v1")
app.include_router(me.router, prefix="/api/v1")
