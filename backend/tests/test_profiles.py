import uuid

import pytest
from sqlalchemy import func, select

from app.core.security import CurrentUser
from app.models import Profile
from app.services.profiles import get_or_create_profile


def make_user(display_name="Sam", email="sam@example.com"):
    return CurrentUser(id=uuid.uuid4(), email=email, display_name=display_name)


def test_first_request_creates_the_profile(db_session):
    user = make_user()

    profile = get_or_create_profile(db_session, user)

    assert profile.id == user.id
    assert profile.display_name == "Sam"


def test_later_requests_do_not_create_or_rename(db_session):
    user = make_user()
    get_or_create_profile(db_session, user)
    renamed = CurrentUser(id=user.id, email=user.email, display_name="Other")

    profile = get_or_create_profile(db_session, renamed)

    assert profile.display_name == "Sam"
    assert db_session.scalar(select(func.count()).select_from(Profile)) == 1


@pytest.mark.parametrize("missing_name", [None, "", "   ", 42])
def test_name_falls_back_to_the_email(db_session, missing_name):
    user = make_user(display_name=missing_name, email="lina@example.com")

    profile = get_or_create_profile(db_session, user)

    assert profile.display_name == "lina"
