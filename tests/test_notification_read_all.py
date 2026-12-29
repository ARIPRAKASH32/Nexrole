from backend.extensions import db
from backend.models import Notification, User
from backend.security import hash_password


def _login(client, email, password):
    csrf = client.get("/api/auth/csrf-token").get_json()["csrf_token"]
    resp = client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
        headers={"X-CSRFToken": csrf},
    )
    assert resp.status_code == 200
    return client.get("/api/auth/csrf-token").get_json()["csrf_token"]


def test_read_all_requires_authentication(client):
    csrf = client.get("/api/auth/csrf-token").get_json()["csrf_token"]
    resp = client.post("/api/learner/notifications/read-all", headers={"X-CSRFToken": csrf})
    assert resp.status_code == 401


def test_read_all_marks_only_own_unread_notifications(app, client):
    with app.app_context():
        u1 = User(
            email="notif_u1@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="learner",
            full_name="Notif U1",
        )
        u2 = User(
            email="notif_u2@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="learner",
            full_name="Notif U2",
        )
        db.session.add_all([u1, u2])
        db.session.flush()

        # u1: 2 unread, 1 already read
        db.session.add_all([
            Notification(user_id=u1.id, message="U1 unread 1", is_read=False),
            Notification(user_id=u1.id, message="U1 unread 2", is_read=False),
            Notification(user_id=u1.id, message="U1 read", is_read=True),
            # u2: 1 unread
            Notification(user_id=u2.id, message="U2 unread", is_read=False),
        ])
        db.session.commit()
        u1_id, u2_id = u1.id, u2.id

    csrf = _login(client, "notif_u1@example.com", "StrongPass1!")
    resp = client.post("/api/learner/notifications/read-all", headers={"X-CSRFToken": csrf})
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["success"] is True
    assert data["updated_count"] == 2
    assert data["message"] == "All notifications marked as read"

    with app.app_context():
        u1_unread = Notification.query.filter_by(user_id=u1_id, is_read=False).count()
        u2_unread = Notification.query.filter_by(user_id=u2_id, is_read=False).count()
        assert u1_unread == 0
        assert u2_unread == 1


def test_read_all_with_zero_unread(app, client):
    with app.app_context():
        u = User(
            email="notif_zero@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="learner",
            full_name="Notif Zero",
        )
        db.session.add(u)
        db.session.commit()

    csrf = _login(client, "notif_zero@example.com", "StrongPass1!")
    resp = client.post("/api/learner/notifications/read-all", headers={"X-CSRFToken": csrf})
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["success"] is True
    assert data["updated_count"] == 0
