import tempfile
import pytest

from backend import create_app
from backend.extensions import db, limiter


@pytest.fixture()
def app():
    with tempfile.TemporaryDirectory() as upload_dir:
        app = create_app("testing")
        app.config["UPLOAD_FOLDER"] = upload_dir
        app.config["MAX_CONTENT_LENGTH"] = 1024 * 1024  # 1 MB for tests
        with app.app_context():
            db.create_all()
        yield app
        with app.app_context():
            db.session.remove()
            db.drop_all()
        limiter.reset()


@pytest.fixture()
def client(app):
    return app.test_client()


def get_csrf(client):
    resp = client.get("/api/auth/csrf-token")
    return resp.get_json()["csrf_token"]
