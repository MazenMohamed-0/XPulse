import uuid
from datetime import UTC, datetime, timedelta

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec

from app.core.security import InvalidToken, verify_token

ISSUER = "https://example.supabase.co/auth/v1"
USER_ID = uuid.uuid4()

# Our own throwaway key pair, playing the part of Supabase's.
PRIVATE_KEY = ec.generate_private_key(ec.SECP256R1())
PUBLIC_KEY = PRIVATE_KEY.public_key()


def make_token(key=PRIVATE_KEY, **changes):
    """A good token. Pass a claim to replace it with a bad value."""
    claims = {
        "sub": str(USER_ID),
        "email": "sam@example.com",
        "aud": "authenticated",
        "iss": ISSUER,
        "exp": datetime.now(UTC) + timedelta(hours=1),
        "user_metadata": {"display_name": "Sam"},
    }
    claims.update(changes)
    return jwt.encode(claims, key, algorithm="ES256")


def test_valid_token_gives_the_user():
    user = verify_token(make_token(), PUBLIC_KEY, ISSUER)

    assert user.id == USER_ID
    assert user.email == "sam@example.com"
    assert user.display_name == "Sam"


@pytest.mark.parametrize(
    "bad_token",
    [
        make_token(exp=datetime.now(UTC) - timedelta(minutes=1)),  # expired
        make_token(key=ec.generate_private_key(ec.SECP256R1())),  # forged
        make_token(iss="https://someone-else.supabase.co/auth/v1"),  # other project
        make_token(aud="anon"),  # not a logged-in user
        make_token(sub="not-a-uuid"),
        make_token(sub=None), # no user id
        "not-even-a-token",
    ],
)
def test_bad_tokens_are_rejected(bad_token):
    with pytest.raises(InvalidToken):
        verify_token(bad_token, PUBLIC_KEY, ISSUER)
