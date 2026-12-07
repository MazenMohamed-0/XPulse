from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    """Tells us the API is up. No auth, no database."""
    return {"status": "ok"}
