from fastapi import FastAPI

from app.api.v1 import health

app = FastAPI(title="XPulse API")

# Every route lives under /api/v1 (see docs/plan.md, "API style").
app.include_router(health.router, prefix="/api/v1")
