import logging
import os

from dotenv import load_dotenv
from flask import Flask, g, jsonify
from sqlalchemy import inspect, text

from backend.config import DevelopmentConfig, ProductionConfig, TestingConfig
from backend.extensions import cors, csrf, db, limiter
from backend.models import User
from backend.routes.admin import admin_bp
from backend.routes.auth import auth_bp
from backend.routes.learner import learner_bp, public_bp
from backend.routes.pages import pages_bp
from backend.security import (
    RedactingFilter,
    apply_security_headers,
    hash_password,
    load_current_user,
)


def create_app(config_name: str | None = None) -> Flask:
    load_dotenv()

    app = Flask(__name__, instance_relative_config=True)

    env = config_name or os.environ.get("FLASK_ENV", "development")
    if env == "production":
        app.config.from_object(ProductionConfig())
    elif env == "testing":
        app.config.from_object(TestingConfig())
    else:
        app.config.from_object(DevelopmentConfig())

    if app.config.get("RATELIMIT_STORAGE_URI") == "memory://" and env == "production":
        app.logger.warning(
            "In-memory rate limiting is active; use a shared backend (e.g. Redis) for multi-worker production."
        )

    # Configure safe structured logging
    for handler in app.logger.handlers:
        handler.addFilter(RedactingFilter())

    db.init_app(app)
    csrf.init_app(app)
    limiter.init_app(app)

    allowed_origins = app.config.get("CORS_ALLOWED_ORIGINS", [])
    if allowed_origins:
        cors.init_app(
            app,
            origins=allowed_origins,
            supports_credentials=True,
            methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
            allow_headers=["Content-Type", "X-CSRFToken"],
        )

    @app.before_request
    def _load_user():
        g.current_user = load_current_user()

    @app.after_request
    def _set_headers(response):
        return apply_security_headers(response)

    # Generic error handlers (never expose stack traces, paths, or SQL)
    @app.errorhandler(400)
    def bad_request(_e):
        return jsonify({"error": "Bad request."}), 400

    @app.errorhandler(401)
    def unauthorized(_e):
        return jsonify({"error": "Authentication required."}), 401

    @app.errorhandler(403)
    def forbidden(_e):
        return jsonify({"error": "Forbidden."}), 403

    @app.errorhandler(404)
    def not_found(_e):
        return jsonify({"error": "Resource not found."}), 404

    @app.errorhandler(413)
    def payload_too_large(_e):
        return jsonify({"error": "Uploaded file exceeds maximum allowed size."}), 413

    @app.errorhandler(429)
    def rate_limit_exceeded(_e):
        return jsonify({"error": "Too many requests. Please try again later."}), 429

    @app.errorhandler(500)
    def internal_error(_e):
        app.logger.error("Unhandled internal server error.")
        return jsonify({"error": "An internal error occurred."}), 500

    app.register_blueprint(auth_bp)
    app.register_blueprint(learner_bp)
    app.register_blueprint(public_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(pages_bp)

    @app.get("/api/health")
    def health_check():
        try:
            db.session.execute(text("SELECT 1"))
            return jsonify({"status": "ok", "database": "connected"}), 200
        except Exception:
            app.logger.error("Health check failed: database unreachable.")
            return jsonify({"status": "degraded", "database": "unreachable"}), 503

    @app.get("/api/health/ready")
    def readiness_check():
        checks = {"database": "ok", "uploads": "ok"}
        ready = True

        try:
            db.session.execute(text("SELECT 1"))
            existing_tables = set(inspect(db.engine).get_table_names())
            required_tables = set(db.metadata.tables.keys())
            if not required_tables.issubset(existing_tables):
                checks["database"] = "missing_tables"
                ready = False
        except Exception:
            app.logger.error("Readiness check failed: database error.")
            checks["database"] = "error"
            ready = False

        upload_dir = app.config.get("UPLOAD_FOLDER", "")
        try:
            if not upload_dir:
                raise ValueError("Upload folder not configured")
            os.makedirs(upload_dir, exist_ok=True)
            if not os.access(upload_dir, os.W_OK):
                checks["uploads"] = "not_writable"
                ready = False
        except Exception:
            app.logger.error("Readiness check failed: upload directory unavailable.")
            checks["uploads"] = "error"
            ready = False

        status_code = 200 if ready else 503
        return jsonify({"status": "ready" if ready else "not_ready", "checks": checks}), status_code

    with app.app_context():
        db.create_all()
        _seed_admin_from_env()

    return app


def _seed_admin_from_env() -> None:
    admin_email = (os.environ.get("ADMIN_EMAIL") or "").strip().lower()
    admin_password = os.environ.get("ADMIN_PASSWORD") or ""
    if admin_email and admin_password:
        if not User.query.filter_by(email=admin_email).first():
            admin = User(
                email=admin_email,
                password_hash=hash_password(admin_password),
                role="admin",
                full_name="Administrator",
            )
            db.session.add(admin)
            db.session.commit()
