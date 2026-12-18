from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_session
from app.core.security import CurrentUser
from app.deps import get_current_user
from app.schemas.profile import ProfileResponse
from app.services.profiles import get_or_create_profile

router = APIRouter()


@router.get("/me", response_model=ProfileResponse)
def read_me(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
):
    """The logged-in user's profile, created on their first request."""
    return get_or_create_profile(session, user)
