from backend.extensions import db
from backend.models import Career, Skill, User
from backend.security import hash_password


def _login(client, email, password):
    csrf = client.get("/api/auth/csrf-token").get_json()["csrf_token"]
    resp = client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
        headers={"X-CSRFToken": csrf},
    )
    assert resp.status_code == 200


def test_search_requires_authentication(client):
    assert client.get("/api/learner/careers").status_code == 401
    assert client.get("/api/learner/skills").status_code == 401


def test_search_careers_and_skills(app, client):
    with app.app_context():
        u = User(
            email="search_u@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="learner",
            full_name="Search User",
        )
        db.session.add(u)
        db.session.add_all([
            Career(slug="backend-dev", title="Backend Developer", description="APIs and SQLite"),
            Career(slug="frontend-dev", title="Frontend Developer", description="HTML CSS JS"),
            Career(slug="data-eng", title="Data Engineer", description="Pipelines and SQL"),
            Skill(name="Python", category="backend"),
            Skill(name="SQLite", category="database"),
            Skill(name="Bootstrap", category="frontend"),
        ])
        db.session.commit()

    _login(client, "search_u@example.com", "StrongPass1!")

    # Keyword search on careers
    r1 = client.get("/api/learner/careers?q=SQL")
    assert r1.status_code == 200
    d1 = r1.get_json()
    assert d1["total"] == 2
    assert [c["slug"] for c in d1["careers"]] == ["backend-dev", "data-eng"]

    # Sort descending
    r2 = client.get("/api/learner/careers?q=SQL&sort=title_desc")
    assert r2.status_code == 200
    assert [c["slug"] for c in r2.get_json()["careers"]] == ["data-eng", "backend-dev"]

    # No results
    r3 = client.get("/api/learner/careers?q=NonExistentXYZ")
    assert r3.status_code == 200
    assert r3.get_json()["total"] == 0
    assert r3.get_json()["careers"] == []

    # Skills category filter + pagination
    r4 = client.get("/api/learner/skills?category=backend&page=1&per_page=10")
    assert r4.status_code == 200
    d4 = r4.get_json()
    assert d4["total"] == 1
    assert d4["skills"][0]["name"] == "Python"
    assert d4["page"] == 1
    assert d4["per_page"] == 10
    assert d4["pages"] == 1

    # Invalid pagination parameters are safely clamped
    r5 = client.get("/api/learner/skills?page=-1&per_page=999")
    assert r5.status_code == 200
    d5 = r5.get_json()
    assert d5["page"] == 1
    assert d5["per_page"] == 50
