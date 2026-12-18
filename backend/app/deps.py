"""Things a route can ask for with Depends()."""

from functools import lru_cache
from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient, PyJWTError
from jwt.exceptions import PyJWKClientConnectionError

from app.core.config import Settings, get_settings
from app.core.errors import ApiError
from app.core.security import CurrentUser, InvalidToken, verify_token

# Reads the "Authorization: Bearer <token>" header.
# auto_error=False lets us answer in our own error shape.
bearer = HTTPBearer(auto_error=False)


@lru_cache
def get_jwks_client() -> PyJWKClient:
    """Downloads Supabase's public keys and keeps them for a few minutes."""
    return PyJWKClient(f"{get_settings().auth_url}/.well-known/jwks.json")


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    jwks_client: Annotated[PyJWKClient, Depends(get_jwks_client)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> CurrentUser:
    """The logged-in user, or 401."""
    not_logged_in = ApiError(401, "not_authenticated", "Log in to continue.")
    if credentials is None:
        raise not_logged_in

    token = credentials.credentials
    try:
        # The token's header names which public key to check it with.
        public_key = jwks_client.get_signing_key_from_jwt(token).key
        return verify_token(token, public_key, issuer=settings.auth_url)
    except PyJWKClientConnectionError:
        raise  # We cannot reach Supabase. That is our problem, not a bad token.
    except (PyJWTError, InvalidToken) as error:
        # Same answer for every bad token, so an attacker learns nothing from it.
        raise not_logged_in from error
