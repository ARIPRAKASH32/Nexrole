from backend.extensions import db
from backend.models import Career, Roadmap, Skill, User
from backend.security import hash_password


def test_public_stats_empty_db(client):
    resp = client.get("/api/public/stats")
    assert resp.status_code == 200
    payload = resp.get_json()
    assert payload["success"] is True
    assert payload["data"] == {
        "learners": 0,
        "careers": 0,
        "skills": 0,
        "roadmaps": 0,
    }


def test_public_stats_counts_and_privacy(app, client):
    with app.app_context():
        learner = User(
            email="stats_learner@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="learner",
            full_name="Stats Learner",
        )
        admin = User(
            email="stats_admin@example.com",
            password_hash=hash_password("StrongPass1!"),
            role="admin",
            full_name="Stats Admin",
        )
        db.session.add_all([learner, admin])
        db.session.flush()
        db.session.add_all([
            Career(slug="cloud-arch", title="Cloud Architect", description="Cloud"),
            Skill(name="Docker", category="devops"),
            Skill(name="SQLite", category="database"),
            Roadmap(user_id=learner.id, career_slug="cloud-arch", title="Cloud Path"),
        ])
        db.session.commit()

    resp = client.get("/api/public/stats")
    assert resp.status_code == 200
    payload = resp.get_json()
    assert payload["success"] is True
    assert payload["data"] == {
        "learners": 1,
        "careers": 1,
        "skills": 2,
        "roadmaps": 1,
    }
    raw = resp.get_data(as_text=True)
    assert "stats_learner@example.com" not in raw
    assert "stats_admin@example.com" not in raw
