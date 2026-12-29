from backend.extensions import db
from backend.models import Resume, User
from backend.security import hash_password


def _login_user(client, email, password):
    csrf = client.get("/api/auth/csrf-token").get_json()["csrf_token"]
    resp = client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
        headers={"X-CSRFToken": csrf},
    )
    assert resp.status_code == 200
    return csrf


def test_resumes_pagination_empty(app, client):
    with app.app_context():
        user = User(
            email="empty_pag@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="learner",
            full_name="Empty Pag",
        )
        db.session.add(user)
        db.session.commit()

    _login_user(client, "empty_pag@example.com", "StrongPass1!")
    resp = client.get("/api/learner/resumes")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["resumes"] == []
    assert data["total"] == 0
    assert data["page"] == 1
    assert data["per_page"] == 20
    assert data["pages"] == 0


def test_resumes_pagination_first_last_and_invalid_params(app, client):
    with app.app_context():
        user = User(
            email="pag_user@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="learner",
            full_name="Pag User",
        )
        db.session.add(user)
        db.session.flush()
        for i in range(5):
            db.session.add(
                Resume(
                    user_id=user.id,
                    original_filename=f"resume_{i}.pdf",
                    stored_filename=f"stored_{i}.pdf",
                    mime_type="application/pdf",
                    size_bytes=1024,
                )
            )
        db.session.commit()

    _login_user(client, "pag_user@example.com", "StrongPass1!")

    # First page with per_page=2 -> 3 pages total
    resp1 = client.get("/api/learner/resumes?page=1&per_page=2")
    assert resp1.status_code == 200
    d1 = resp1.get_json()
    assert len(d1["resumes"]) == 2
    assert d1["total"] == 5
    assert d1["page"] == 1
    assert d1["per_page"] == 2
    assert d1["pages"] == 3

    # Last page
    resp3 = client.get("/api/learner/resumes?page=3&per_page=2")
    assert resp3.status_code == 200
    d3 = resp3.get_json()
    assert len(d3["resumes"]) == 1
    assert d3["page"] == 3
    assert d3["total"] == 5
    assert d3["pages"] == 3

    # Invalid parameters: negative page, non-numeric, excessive per_page
    resp_invalid = client.get("/api/learner/resumes?page=-5&per_page=999")
    assert resp_invalid.status_code == 200
    di = resp_invalid.get_json()
    assert di["page"] == 1
    assert di["per_page"] == 50  # clamped to max_per_page=50

    resp_bad_str = client.get("/api/learner/resumes?page=abc&per_page=xyz")
    assert resp_bad_str.status_code == 200
    dbad = resp_bad_str.get_json()
    assert dbad["page"] == 1
    assert dbad["per_page"] == 20


def test_admin_users_pagination_metadata(app, client):
    with app.app_context():
        admin = User(
            email="admin_pag@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="admin",
            full_name="Admin Pag",
        )
        db.session.add(admin)
        db.session.commit()

    _login_user(client, "admin_pag@example.com", "StrongPass1!")
    resp = client.get("/api/admin/users?page=1&per_page=10")
    assert resp.status_code == 200
    data = resp.get_json()
    assert "users" in data
    assert data["total"] >= 1
    assert data["page"] == 1
    assert data["per_page"] == 10
    assert data["pages"] >= 1
