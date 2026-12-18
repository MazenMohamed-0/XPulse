"""Every kind of error has the same shape. A small app of our own provokes each one."""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel

from app.core.errors import ApiError, register_error_handlers


class NewThing(BaseModel):
    title: str


@pytest.fixture
def client():
    app = FastAPI()
    register_error_handlers(app)

    @app.post("/things")
    def create_thing(thing: NewThing):
        return {}

    @app.get("/rule")
    def broken_rule():
        raise ApiError(409, "chain_broken", "Complete the earlier goal first.")

    @app.get("/boom")
    def boom():
        raise RuntimeError("a bug")

    # By default the test client re-raises server errors. Switch that off to see
    # what a real caller would receive.
    return TestClient(app, raise_server_exceptions=False)


def test_our_own_error(client):
    response = client.get("/rule")

    assert response.status_code == 409
    assert response.json() == {
        "code": "chain_broken",
        "message": "Complete the earlier goal first.",
    }


def test_unknown_url(client):
    response = client.get("/nowhere")

    assert response.status_code == 404
    assert response.json() == {"code": "not_found", "message": "Not found."}


def test_wrong_method(client):
    response = client.get("/things")

    assert response.status_code == 405
    assert response.json()["code"] == "method_not_allowed"


def test_invalid_input_lists_each_bad_field(client):
    response = client.post("/things", json={})

    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "validation_error"
    assert body["details"][0]["field"] == "body.title"


def test_unexpected_error_hides_the_details(client):
    response = client.get("/boom")

    assert response.status_code == 500
    assert response.json()["code"] == "server_error"
    assert "bug" not in response.text
