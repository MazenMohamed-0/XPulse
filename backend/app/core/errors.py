"""Every error the API returns looks the same: {"code": ..., "message": ...}."""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

# Built-in HTTP errors that FastAPI raises by itself (unknown URL, wrong method).
BUILT_IN_ERRORS = {
    404: ("not_found", "Not found."),
    405: ("method_not_allowed", "That method is not allowed here."),
}


class ApiError(Exception):
    """Raised by our own code, for example ApiError(409, "chain_broken", "...")."""

    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.code = code  # for the frontend to check
        self.message = message  # for a person to read


def error_response(status_code: int, code: str, message: str, headers=None, **extra):
    return JSONResponse(
        status_code=status_code,
        content={"code": code, "message": message, **extra},
        headers=headers,
    )


def api_error_handler(request: Request, error: ApiError) -> JSONResponse:
    # On a 401, HTTP expects the server to say how to log in.
    headers = {"WWW-Authenticate": "Bearer"} if error.status_code == 401 else None
    return error_response(error.status_code, error.code, error.message, headers)


def http_error_handler(request: Request, error: StarletteHTTPException) -> JSONResponse:
    code, message = BUILT_IN_ERRORS.get(
        error.status_code, (f"http_{error.status_code}", "The request could not be completed.")
    )
    return error_response(error.status_code, code, message, error.headers)


def validation_error_handler(request: Request, error: RequestValidationError) -> JSONResponse:
    # One entry per bad field, so a form can show the message next to the right input.
    details = [
        {"field": ".".join(str(part) for part in item["loc"]), "message": item["msg"]}
        for item in error.errors()
    ]
    return error_response(422, "validation_error", "The request is not valid.", details=details)


def server_error_handler(request: Request, error: Exception) -> JSONResponse:
    # Never show the real error to the caller. The server's log still records it.
    return error_response(500, "server_error", "Something went wrong on our side.")


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(ApiError, api_error_handler)
    app.add_exception_handler(StarletteHTTPException, http_error_handler)
    app.add_exception_handler(RequestValidationError, validation_error_handler)
    app.add_exception_handler(Exception, server_error_handler)
