from backend.extensions import db


def test_health_ok(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "ok"
    assert data["database"] == "connected"


def test_readiness_ok(client):
    resp = client.get("/api/health/ready")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "ready"
    assert data["checks"] == {"database": "ok", "uploads": "ok"}


def test_readiness_fails_when_upload_dir_missing(app, client):
    original = app.config["UPLOAD_FOLDER"]
    app.config["UPLOAD_FOLDER"] = ""
    try:
        resp = client.get("/api/health/ready")
        assert resp.status_code == 503
        data = resp.get_json()
        assert data["status"] == "not_ready"
        assert data["checks"]["uploads"] == "error"
    finally:
        app.config["UPLOAD_FOLDER"] = original


def test_readiness_fails_when_db_tables_missing(app, client):
    with app.app_context():
        db.drop_all()
    try:
        resp = client.get("/api/health/ready")
        assert resp.status_code == 503
        data = resp.get_json()
        assert data["status"] == "not_ready"
        assert data["checks"]["database"] == "missing_tables"
    finally:
        with app.app_context():
            db.create_all()
