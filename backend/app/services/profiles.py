from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.security import CurrentUser
from app.models import Profile


def default_display_name(user: CurrentUser) -> str:
    """The name from registration, or else the part of the email before @."""
    # The user controls this value, so check that it really is non-empty text.
    if isinstance(user.display_name, str) and user.display_name.strip():
        return user.display_name.strip()
    return user.email.split("@")[0]


def get_or_create_profile(session: Session, user: CurrentUser) -> Profile:
    """Return the user's profile, creating it on their first request."""
    profile = session.get(Profile, user.id)
    if profile is not None:
        return profile

    # Two first requests can arrive at once. "Do nothing on conflict" means the
    # second insert is skipped instead of crashing on the duplicate id.
    session.execute(
        insert(Profile)
        .values(id=user.id, display_name=default_display_name(user))
        .on_conflict_do_nothing()
    )
    session.commit()
    return session.get_one(Profile, user.id)
