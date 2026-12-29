import io
import os
from backend.config import ProductionConfig
from backend.extensions import db
from backend.models import Notification, User
from backend.security import hash_password
from tests.conftest import get_csrf

STRONG_PW = "Str0ng!Passw0rd"


def register_user(client, email, password=STRONG_PW, extra=None):
    token = get_csrf(client)
    payload = {"email": email, "password": password, "full_name": "Test User"}
    if extra:
        payload.update(extra)
    return client.post(
        "/api/auth/register",
        json=payload,
        headers={"X-CSRFToken": token},
    )


def login_user(client, email, password=STRONG_PW):
    token = get_csrf(client)
    return client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
        headers={"X-CSRFToken": token},
    )


# --- 1. Authentication Tests ---
def test_register_and_password_hashing(app, client):
    resp = register_user(client, "alice@example.com")
    assert resp.status_code == 201
    data = resp.get_json()
    assert "password" not in data["user"]
    assert "password_hash" not in data["user"]

    with app.app_context():
        user = User.query.filter_by(email="alice@example.com").first()
        assert user is not None
        assert user.password_hash.startswith("$argon2id$")
        assert user.password_hash != STRONG_PW
        assert user.role == "learner"


def test_duplicate_email_and_weak_password(client):
    assert register_user(client, "bob@example.com").status_code == 201
    assert register_user(client, "bob@example.com").status_code == 409
    assert register_user(client, "weak@example.com", password="123").status_code == 400


def test_generic_login_errors(client):
    register_user(client, "carol@example.com")
    r1 = login_user(client, "nonexistent@example.com", STRONG_PW)
    r2 = login_user(client, "carol@example.com", "Wrong!Pass123")
    assert r1.status_code == 401
    assert r2.status_code == 401
    assert r1.get_json()["error"] == "Invalid email or password."
    assert r2.get_json()["error"] == "Invalid email or password."


def test_logout_and_session_invalidation(client):
    register_user(client, "dave@example.com")
    assert client.get("/api/auth/me").status_code == 200
    token = get_csrf(client)
    assert client.post("/api/auth/logout", headers={"X-CSRFToken": token}).status_code == 200
    assert client.get("/api/auth/me").status_code == 401


def test_rate_limiting_auth_endpoints(client):
    for i in range(5):
        login_user(client, f"nobody{i}@example.com", "Wrong!Pass123")
    r = login_user(client, "nobody6@example.com", "Wrong!Pass123")
    assert r.status_code == 429


def test_sensitive_changes_require_current_password(client):
    register_user(client, "eve@example.com")
    token = get_csrf(client)
    r_email = client.post(
        "/api/auth/change-email",
        json={"current_password": "Wrong!Password1", "new_email": "eve2@example.com"},
        headers={"X-CSRFToken": token},
    )
    assert r_email.status_code == 403

    r_pw = client.post(
        "/api/auth/change-password",
        json={"current_password": "Wrong!Password1", "new_password": "NewStr0ng!Password"},
        headers={"X-CSRFToken": token},
    )
    assert r_pw.status_code == 403


# --- 2. Access Control & Ownership Tests ---
def test_logged_out_cannot_access_learner_apis(client):
    assert client.get("/api/learner/profile").status_code == 401
    assert client.get("/api/learner/resumes").status_code == 401
    assert client.get("/api/learner/notifications").status_code == 401


def test_public_registration_cannot_create_admin(client):
    resp = register_user(client, "wannabe@example.com", extra={"role": "admin"})
    assert resp.status_code == 201
    assert resp.get_json()["user"]["role"] == "learner"
    assert client.get("/api/admin/users").status_code == 403


def test_cross_user_idor_prevention(app, client):
    # User A creates resources
    register_user(client, "usera@example.com")
    token_a = get_csrf(client)
    res_resume = client.post(
        "/api/learner/resumes",
        data={"file": (io.BytesIO(b"%PDF-1.4\n%test"), "cv.pdf", "application/pdf")},
        content_type="multipart/form-data",
        headers={"X-CSRFToken": token_a},
    )
    resume_id = res_resume.get_json()["resume"]["id"]

    res_assess = client.post(
        "/api/learner/assessments",
        json={"title": "Python Quiz", "score": 90, "answers": {"q1": "a"}},
        headers={"X-CSRFToken": token_a},
    )
    assess_id = res_assess.get_json()["assessment"]["id"]

    res_road = client.post(
        "/api/learner/roadmaps",
        json={"career_slug": "backend-dev", "title": "Backend"},
        headers={"X-CSRFToken": token_a},
    )
    roadmap_id = res_road.get_json()["roadmap"]["id"]

    with app.app_context():
        ua = User.query.filter_by(email="usera@example.com").first()
        notif = Notification(user_id=ua.id, message="Secret alert")
        db.session.add(notif)
        db.session.commit()
        notif_id = notif.id

    client.post("/api/auth/logout", headers={"X-CSRFToken": token_a})

    # User B tries to access User A's resources
    register_user(client, "userb@example.com")
    token_b = get_csrf(client)
    assert client.get(f"/api/learner/resumes/{resume_id}/download").status_code == 403
    assert client.get(f"/api/learner/assessments/{assess_id}").status_code == 403
    assert client.put(
        f"/api/learner/roadmaps/{roadmap_id}",
        json={"progress": {"step1": True}},
        headers={"X-CSRFToken": token_b},
    ).status_code == 403
    assert client.post(
        f"/api/learner/notifications/{notif_id}/read",
        headers={"X-CSRFToken": token_b},
    ).status_code == 403


# --- 3. Input Validation, CSRF, SQLi, XSS ---
def test_csrf_rejection(client):
    register_user(client, "csrf@example.com")
    resp = client.put("/api/learner/profile", json={"full_name": "No CSRF"})
    assert resp.status_code == 400


def test_unsafe_url_rejection(client):
    register_user(client, "url@example.com")
    token = get_csrf(client)
    resp = client.post(
        "/api/learner/projects",
        json={"title": "Bad", "repo_url": "javascript:alert(1)"},
        headers={"X-CSRFToken": token},
    )
    assert resp.status_code == 400


def test_sqli_resistant_admin_search(app, client):
    with app.app_context():
        admin = User(email="admin@example.com", password_hash=hash_password(STRONG_PW), role="admin")
        db.session.add(admin)
        db.session.commit()
    login_user(client, "admin@example.com")
    resp = client.get("/api/admin/users?q=' OR 1=1 --")
    assert resp.status_code == 200
    assert resp.get_json()["total"] == 0


# --- 4. File Upload Security ---
def test_file_upload_validation(client):
    register_user(client, "up@example.com")
    token = get_csrf(client)

    # Valid DOCX
    r_docx = client.post(
        "/api/learner/resumes",
        data={
            "file": (
                io.BytesIO(b"PK\x03\x04dummy"),
                "resume.docx",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
        content_type="multipart/form-data",
        headers={"X-CSRFToken": token},
    )
    assert r_docx.status_code == 201

    # Invalid extension
    r_exe = client.post(
        "/api/learner/resumes",
        data={"file": (io.BytesIO(b"MZ"), "evil.exe", "application/octet-stream")},
        content_type="multipart/form-data",
        headers={"X-CSRFToken": token},
    )
    assert r_exe.status_code == 400

    # MIME / magic bytes mismatch
    r_spoof = client.post(
        "/api/learner/resumes",
        data={"file": (io.BytesIO(b"not-a-pdf"), "fake.pdf", "application/pdf")},
        content_type="multipart/form-data",
        headers={"X-CSRFToken": token},
    )
    assert r_spoof.status_code == 400

    # Oversized file (> 1MB in test config)
    r_big = client.post(
        "/api/learner/resumes",
        data={"file": (io.BytesIO(b"%PDF-" + b"A" * (1024 * 1024 + 10)), "big.pdf", "application/pdf")},
        content_type="multipart/form-data",
        headers={"X-CSRFToken": token},
    )
    assert r_big.status_code == 413


# --- 5. Configuration & Security Headers ---
def test_security_headers_and_production_config(monkeypatch):
    monkeypatch.setenv("SECRET_KEY", "a-very-long-random-production-secret-key-123456")
    prod = ProductionConfig()
    assert prod.DEBUG is False
    assert prod.SESSION_COOKIE_SECURE is True
    assert prod.SESSION_COOKIE_HTTPONLY is True


def test_response_security_headers(client):
    resp = client.get("/api/auth/csrf-token")
    assert resp.headers.get("X-Frame-Options") == "DENY"
    assert resp.headers.get("X-Content-Type-Options") == "nosniff"
    assert "Content-Security-Policy" in resp.headers
    assert "Referrer-Policy" in resp.headers
    assert "Permissions-Policy" in resp.headers
