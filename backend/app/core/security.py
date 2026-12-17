"""Checks a Supabase login token and says who it belongs to."""

import uuid
from dataclasses import dataclass

import jwt


@dataclass(frozen=True)
class CurrentUser:
    """What we learned from a token that passed every check."""

    id: uuid.UUID
    email: str
    display_name: str | None


class InvalidToken(Exception):
    """The token is missing something, expired, forged or not meant for us."""


def verify_token(token: str, public_key, issuer: str) -> CurrentUser:
    try:
        claims = jwt.decode(
            token,
            public_key,
            # We decide the algorithm, never the token itself.
            algorithms=["ES256"],
            # Who the token is for, and which Supabase project wrote it.
            audience="authenticated",
            issuer=issuer,
            # Reject a token that leaves any of these out.
            options={"require": ["exp", "sub", "aud", "iss"]},
        )
        user_id = uuid.UUID(claims["sub"])
    except (jwt.InvalidTokenError, ValueError) as error:
        raise InvalidToken from error

    return CurrentUser(
        id=user_id,
        email=claims.get("email", ""),
        # Extra data saved at registration. The user can edit it, so it is
        # fine as a name to show, and must never decide what someone may do.
        display_name=claims.get("user_metadata", {}).get("display_name"),
    )
