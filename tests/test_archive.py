from backend.extensions import db
from backend.models import User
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


def _create_user(email):
    u = User(
        email=email,
        password_hash=hash_password("StrongPass1!"),
        role="learner",
        full_name="Archive User",
    )
    db.session.add(u)
    db.session.commit()
    return u


def test_roadmap_archive_restore_and_ownership(app, client):
    with app.app_context():
        _create_user("arch_r1@example.com")
        _create_user("arch_r2@example.com")

    csrf1 = _login(client, "arch_r1@example.com", "StrongPass1!")
    create_resp = client.post(
        "/api/learner/roadmaps",
        json={"career_slug": "backend-eng", "title": "Backend Roadmap"},
        headers={"X-CSRFToken": csrf1},
    )
    assert create_resp.status_code == 201
    rid = create_resp.get_json()["roadmap"]["id"]

    # Archive
    arch_resp = client.post(f"/api/learner/roadmaps/{rid}/archive", headers={"X-CSRFToken": csrf1})
    assert arch_resp.status_code == 200
    assert arch_resp.get_json()["roadmap"]["is_archived"] is True

    # Excluded from default listing
    list_resp = client.get("/api/learner/roadmaps")
    assert list_resp.status_code == 200
    assert len(list_resp.get_json()["roadmaps"]) == 0

    # Included when include_archived=true
    list_all = client.get("/api/learner/roadmaps?include_archived=true")
    assert len(list_all.get_json()["roadmaps"]) == 1

    # Another user cannot restore
    csrf2 = _login(client, "arch_r2@example.com", "StrongPass1!")
    forbid_resp = client.post(f"/api/learner/roadmaps/{rid}/restore", headers={"X-CSRFToken": csrf2})
    assert forbid_resp.status_code == 403

    # Owner restores
    csrf1 = _login(client, "arch_r1@example.com", "StrongPass1!")
    rest_resp = client.post(f"/api/learner/roadmaps/{rid}/restore", headers={"X-CSRFToken": csrf1})
    assert rest_resp.status_code == 200
    assert rest_resp.get_json()["roadmap"]["is_archived"] is False
    assert len(client.get("/api/learner/roadmaps").get_json()["roadmaps"]) == 1


def test_project_archive_restore_and_ownership(app, client):
    with app.app_context():
        _create_user("arch_p1@example.com")
        _create_user("arch_p2@example.com")

    csrf1 = _login(client, "arch_p1@example.com", "StrongPass1!")
    create_resp = client.post(
        "/api/learner/projects",
        json={"title": "My Project", "repo_url": "https://github.com/example/repo"},
        headers={"X-CSRFToken": csrf1},
    )
    assert create_resp.status_code == 201
    pid = create_resp.get_json()["project"]["id"]

    arch_resp = client.post(f"/api/learner/projects/{pid}/archive", headers={"X-CSRFToken": csrf1})
    assert arch_resp.status_code == 200
    assert arch_resp.get_json()["project"]["is_archived"] is True
    assert len(client.get("/api/learner/projects").get_json()["projects"]) == 0

    csrf2 = _login(client, "arch_p2@example.com", "StrongPass1!")
    assert client.post(f"/api/learner/projects/{pid}/archive", headers={"X-CSRFToken": csrf2}).status_code == 403

    csrf1 = _login(client, "arch_p1@example.com", "StrongPass1!")
    rest_resp = client.post(f"/api/learner/projects/{pid}/restore", headers={"X-CSRFToken": csrf1})
    assert rest_resp.status_code == 200
    assert rest_resp.get_json()["project"]["is_archived"] is False
    assert len(client.get("/api/learner/projects").get_json()["projects"]) == 1
