from backend.extensions import db
from backend.models import User
from backend.security import hash_password


def test_auth_me_requires_authentication(client):
    resp = client.get("/api/auth/me")
    assert resp.status_code == 401


def test_auth_me_returns_user_and_last_login_at(app, client):
    with app.app_context():
        user = User(
            email="me_user@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="learner",
            full_name="Me User",
        )
        db.session.add(user)
        db.session.commit()

    csrf = client.get("/api/auth/csrf-token").get_json()["csrf_token"]
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "me_user@example.com", "password": "StrongPass1!"},
        headers={"X-CSRFToken": csrf},
    )
    assert login_resp.status_code == 200

    me_resp = client.get("/api/auth/me")
    assert me_resp.status_code == 200
    user_data = me_resp.get_json()["user"]
    assert user_data["email"] == "me_user@example.com"
    assert user_data["full_name"] == "Me User"
    assert user_data["role"] == "learner"
    assert user_data["last_login_at"] is not None
    assert "password_hash" not in user_data
    assert "password" not in user_data
