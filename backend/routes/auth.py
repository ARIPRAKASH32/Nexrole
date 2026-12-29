from flask import Blueprint, g, jsonify, request, session
from flask_wtf.csrf import generate_csrf

from backend.extensions import db, limiter
from backend.models import User, utcnow
from backend.security import (
    hash_password,
    login_required,
    rotate_session,
    validate_email,
    validate_password_strength,
    verify_password,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.route("/csrf-token", methods=["GET"])
def get_csrf_token():
    return jsonify({"csrf_token": generate_csrf()}), 200


@auth_bp.route("/register", methods=["POST"])
@limiter.limit("5 per minute")
def register():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    full_name = (data.get("full_name") or "").strip()[:120]

    if not validate_email(email):
        return jsonify({"error": "Invalid email address."}), 400

    ok, msg = validate_password_strength(password)
    if not ok:
        return jsonify({"error": msg}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    # Public registration always creates a learner; never trust client-supplied role.
    user = User(
        email=email,
        password_hash=hash_password(password),
        role="learner",
        full_name=full_name,
    )
    db.session.add(user)
    db.session.commit()

    rotate_session(user)
    return jsonify({"user": user.to_private_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
@limiter.limit("5 per minute")
def login():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid email or password."}), 401

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first() if email else None
    if not user or not verify_password(user.password_hash, password):
        return jsonify({"error": "Invalid email or password."}), 401

    user.last_login_at = utcnow()
    db.session.commit()
    rotate_session(user)
    return jsonify({"user": user.to_private_dict()}), 200


@auth_bp.route("/logout", methods=["POST"])
@login_required
def logout():
    session.clear()
    return jsonify({"message": "Logged out."}), 200


@auth_bp.route("/me", methods=["GET"])
@login_required
def me():
    return jsonify({"user": g.current_user.to_private_dict()}), 200


@auth_bp.route("/forgot-password", methods=["POST"])
@limiter.limit("5 per minute")
def forgot_password():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not validate_email((data.get("email") or "").strip()):
        return jsonify({"error": "Invalid email address."}), 400
    # Generic response; email delivery is not configured in this environment.
    return jsonify({
        "message": "If an account exists for that email, password reset instructions would be sent (email delivery not configured)."
    }), 200


@auth_bp.route("/reset-password", methods=["POST"])
@limiter.limit("5 per minute")
def reset_password():
    return jsonify({"error": "Password reset via email token is not configured in this environment."}), 501


@auth_bp.route("/change-email", methods=["POST"])
@login_required
@limiter.limit("5 per minute")
def change_email():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400

    current_password = data.get("current_password") or ""
    new_email = (data.get("new_email") or "").strip().lower()

    if not verify_password(g.current_user.password_hash, current_password):
        return jsonify({"error": "Current password is incorrect."}), 403

    if not validate_email(new_email):
        return jsonify({"error": "Invalid email address."}), 400

    if new_email == g.current_user.email:
        return jsonify({"error": "New email must be different from current email."}), 400

    if User.query.filter_by(email=new_email).first():
        return jsonify({"error": "Unable to update email address."}), 409

    g.current_user.email = new_email
    db.session.commit()
    return jsonify({
        "user": g.current_user.to_private_dict(),
        "note": "Email updated. Email verification is not configured.",
    }), 200


@auth_bp.route("/change-password", methods=["POST"])
@login_required
@limiter.limit("5 per minute")
def change_password():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400

    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    if not verify_password(g.current_user.password_hash, current_password):
        return jsonify({"error": "Current password is incorrect."}), 403

    ok, msg = validate_password_strength(new_password)
    if not ok:
        return jsonify({"error": msg}), 400

    if verify_password(g.current_user.password_hash, new_password):
        return jsonify({"error": "New password must be different from current password."}), 400

    g.current_user.password_hash = hash_password(new_password)
    # Invalidate all other active sessions by incrementing session_version
    g.current_user.session_version += 1
    db.session.commit()

    rotate_session(g.current_user)
    return jsonify({"message": "Password updated successfully."}), 200
