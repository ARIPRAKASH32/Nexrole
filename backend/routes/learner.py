import json
import os
import secrets

from flask import Blueprint, current_app, g, jsonify, request, send_file

from backend.extensions import db
from backend.models import (
    AssessmentAttempt,
    ChallengeSubmission,
    Notification,
    Portfolio,
    Resume,
    Roadmap,
    SavedProject,
    utcnow,
)
from backend.security import (
    SLUG_REGEX,
    login_required,
    validate_int_id,
    validate_pagination,
    validate_url,
)

learner_bp = Blueprint("learner", __name__, url_prefix="/api/learner")
public_bp = Blueprint("public_api", __name__, url_prefix="/api/public")

ALLOWED_RESUME_EXTS = {"pdf", "docx"}
ALLOWED_RESUME_MIMES = {
    "pdf": {"application/pdf"},
    "docx": {"application/vnd.openxmlformats-officedocument.wordprocessingml.document"},
}

ALLOWED_AVATAR_EXTS = {"png", "jpg", "jpeg", "webp"}


def _check_magic_bytes(header: bytes, ext: str) -> bool:
    if ext == "pdf":
        return header.startswith(b"%PDF-")
    if ext == "docx":
        return header.startswith(b"PK\x03\x04")
    if ext == "png":
        return header.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in ("jpg", "jpeg"):
        return header.startswith(b"\xff\xd8\xff")
    if ext == "webp":
        return header[:4] == b"RIFF" and header[8:12] == b"WEBP"
    return False


def _safe_upload_path(stored_filename: str) -> str:
    upload_dir = os.path.realpath(current_app.config["UPLOAD_FOLDER"])
    os.makedirs(upload_dir, exist_ok=True)
    target = os.path.realpath(os.path.join(upload_dir, stored_filename))
    if not target.startswith(upload_dir + os.sep):
        raise ValueError("Invalid file path.")
    return target


# --- Profile ---
@learner_bp.route("/profile", methods=["GET", "PUT"])
@login_required
def profile():
    user = g.current_user
    if request.method == "GET":
        return jsonify({"profile": user.to_private_dict()}), 200

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400

    full_name = data.get("full_name", user.full_name)
    bio = data.get("bio", user.bio)
    phone = data.get("phone", user.phone)
    dob = data.get("dob", user.dob)

    if not isinstance(full_name, str) or len(full_name) > 120:
        return jsonify({"error": "Invalid full_name."}), 400
    if not isinstance(bio, str) or len(bio) > 2000:
        return jsonify({"error": "Invalid bio."}), 400
    if not isinstance(phone, str) or len(phone) > 30:
        return jsonify({"error": "Invalid phone."}), 400
    if not isinstance(dob, str) or len(dob) > 20:
        return jsonify({"error": "Invalid dob."}), 400

    user.full_name = full_name.strip()
    user.bio = bio.strip()
    user.phone = phone.strip()
    user.dob = dob.strip()
    db.session.commit()
    return jsonify({"profile": user.to_private_dict()}), 200


# --- Avatar Upload ---
@learner_bp.route("/avatar", methods=["POST"])
@login_required
def upload_avatar():
    if "file" not in request.files:
        return jsonify({"error": "No file provided."}), 400
    file = request.files["file"]
    if not file or not file.filename or "." not in file.filename:
        return jsonify({"error": "Invalid filename."}), 400

    ext = file.filename.rsplit(".", 1)[1].lower()
    if ext not in ALLOWED_AVATAR_EXTS:
        return jsonify({"error": "Unsupported image format."}), 400

    header = file.stream.read(16)
    file.stream.seek(0)
    if not _check_magic_bytes(header, ext):
        return jsonify({"error": "File content does not match image format."}), 400

    stored_name = f"avatar_{secrets.token_hex(16)}.{ext}"
    dest = _safe_upload_path(stored_name)
    file.save(dest)

    if g.current_user.avatar_filename:
        try:
            old_path = _safe_upload_path(g.current_user.avatar_filename)
            if os.path.exists(old_path):
                os.remove(old_path)
        except OSError:
            pass

    g.current_user.avatar_filename = stored_name
    db.session.commit()
    return jsonify({"message": "Avatar uploaded."}), 201


# --- Resumes ---
@learner_bp.route("/resumes", methods=["GET", "POST"])
@login_required
def resumes():
    if request.method == "GET":
        page, per_page = validate_pagination(request.args.get("page"), request.args.get("per_page"))
        items = (
            Resume.query.filter_by(user_id=g.current_user.id)
            .order_by(Resume.created_at.desc())
            .paginate(page=page, per_page=per_page, error_out=False)
        )
        return jsonify({"resumes": [r.to_dict() for r in items.items]}), 200

    if "file" not in request.files:
        return jsonify({"error": "No file provided."}), 400
    file = request.files["file"]
    if not file or not file.filename or "." not in file.filename:
        return jsonify({"error": "Invalid filename."}), 400

    ext = file.filename.rsplit(".", 1)[1].lower()
    if ext not in ALLOWED_RESUME_EXTS:
        return jsonify({"error": "Only PDF and DOCX resumes are allowed."}), 400

    if file.mimetype not in ALLOWED_RESUME_MIMES[ext]:
        return jsonify({"error": "MIME type does not match file extension."}), 400

    header = file.stream.read(16)
    file.stream.seek(0)
    if not _check_magic_bytes(header, ext):
        return jsonify({"error": "File signature does not match declared format."}), 400

    stored_name = f"resume_{secrets.token_hex(16)}.{ext}"
    dest = _safe_upload_path(stored_name)
    file.save(dest)
    size_bytes = os.path.getsize(dest)

    resume = Resume(
        user_id=g.current_user.id,
        original_filename=os.path.basename(file.filename)[:255],
        stored_filename=stored_name,
        mime_type=file.mimetype,
        size_bytes=size_bytes,
        analysis_summary="Pending analysis.",
    )
    db.session.add(resume)
    db.session.commit()
    return jsonify({"resume": resume.to_dict()}), 201


@learner_bp.route("/resumes/<int:resume_id>/download", methods=["GET"])
@login_required
def download_resume(resume_id):
    resume = Resume.query.get_or_404(resume_id)
    if resume.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    path = _safe_upload_path(resume.stored_filename)
    if not os.path.exists(path):
        return jsonify({"error": "File not found."}), 404
    return send_file(path, as_attachment=True, download_name=resume.original_filename)


@learner_bp.route("/resumes/<int:resume_id>", methods=["DELETE"])
@login_required
def delete_resume(resume_id):
    resume = Resume.query.get_or_404(resume_id)
    if resume.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    try:
        path = _safe_upload_path(resume.stored_filename)
        if os.path.exists(path):
            os.remove(path)
    except OSError:
        pass
    db.session.delete(resume)
    db.session.commit()
    return jsonify({"message": "Resume deleted."}), 200


# --- Assessment Attempts ---
@learner_bp.route("/assessments", methods=["GET", "POST"])
@login_required
def assessments():
    if request.method == "GET":
        items = AssessmentAttempt.query.filter_by(user_id=g.current_user.id).all()
        return jsonify({"assessments": [a.to_dict() for a in items]}), 200

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400
    title = (data.get("title") or "").strip()
    score = data.get("score", 0)
    answers = data.get("answers", {})
    if not title or len(title) > 150 or not isinstance(score, int) or not (0 <= score <= 100):
        return jsonify({"error": "Invalid assessment data."}), 400

    attempt = AssessmentAttempt(
        user_id=g.current_user.id,
        title=title,
        score=score,
        answers_json=json.dumps(answers if isinstance(answers, dict) else {}),
    )
    db.session.add(attempt)
    db.session.commit()
    return jsonify({"assessment": attempt.to_dict()}), 201


@learner_bp.route("/assessments/<int:attempt_id>", methods=["GET"])
@login_required
def get_assessment(attempt_id):
    attempt = AssessmentAttempt.query.get_or_404(attempt_id)
    if attempt.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    return jsonify({"assessment": attempt.to_dict()}), 200


# --- Roadmaps ---
@learner_bp.route("/roadmaps", methods=["GET", "POST"])
@login_required
def roadmaps():
    if request.method == "GET":
        include_archived = request.args.get("include_archived", "").lower() == "true"
        query = Roadmap.query.filter_by(user_id=g.current_user.id)
        if not include_archived:
            query = query.filter_by(is_archived=False)
        items = query.all()
        return jsonify({"roadmaps": [r.to_dict() for r in items]}), 200

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400
    career_slug = (data.get("career_slug") or "").strip()
    title = (data.get("title") or "").strip()
    if not career_slug or not SLUG_REGEX.match(career_slug) or not title or len(title) > 150:
        return jsonify({"error": "Invalid roadmap data."}), 400

    roadmap = Roadmap(
        user_id=g.current_user.id,
        career_slug=career_slug,
        title=title,
        progress_json=json.dumps(data.get("progress", {}) if isinstance(data.get("progress"), dict) else {}),
    )
    db.session.add(roadmap)
    db.session.commit()
    return jsonify({"roadmap": roadmap.to_dict()}), 201


@learner_bp.route("/roadmaps/<int:roadmap_id>", methods=["PUT"])
@login_required
def update_roadmap(roadmap_id):
    roadmap = Roadmap.query.get_or_404(roadmap_id)
    if roadmap.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("progress"), dict):
        return jsonify({"error": "Invalid progress payload."}), 400
    roadmap.progress_json = json.dumps(data["progress"])
    db.session.commit()
    return jsonify({"roadmap": roadmap.to_dict()}), 200


@learner_bp.route("/roadmaps/<int:roadmap_id>/archive", methods=["POST"])
@login_required
def archive_roadmap(roadmap_id):
    roadmap = Roadmap.query.get_or_404(roadmap_id)
    if roadmap.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    roadmap.is_archived = True
    roadmap.archived_at = utcnow()
    db.session.commit()
    return jsonify({"roadmap": roadmap.to_dict()}), 200


@learner_bp.route("/roadmaps/<int:roadmap_id>/restore", methods=["POST"])
@login_required
def restore_roadmap(roadmap_id):
    roadmap = Roadmap.query.get_or_404(roadmap_id)
    if roadmap.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    roadmap.is_archived = False
    roadmap.archived_at = None
    db.session.commit()
    return jsonify({"roadmap": roadmap.to_dict()}), 200


# --- Saved Projects ---
@learner_bp.route("/projects", methods=["GET", "POST"])
@login_required
def projects():
    if request.method == "GET":
        include_archived = request.args.get("include_archived", "").lower() == "true"
        query = SavedProject.query.filter_by(user_id=g.current_user.id)
        if not include_archived:
            query = query.filter_by(is_archived=False)
        items = query.all()
        return jsonify({
            "projects": [
                {
                    "id": p.id,
                    "title": p.title,
                    "description": p.description,
                    "repo_url": p.repo_url,
                    "is_archived": p.is_archived,
                }
                for p in items
            ]
        }), 200

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400
    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()[:2000]
    repo_url = (data.get("repo_url") or "").strip()
    if not title or len(title) > 150 or not validate_url(repo_url):
        return jsonify({"error": "Invalid project data or unsafe URL."}), 400

    proj = SavedProject(
        user_id=g.current_user.id,
        title=title,
        description=description,
        repo_url=repo_url,
    )
    db.session.add(proj)
    db.session.commit()
    return jsonify({"project": {"id": proj.id, "title": proj.title, "repo_url": proj.repo_url, "is_archived": proj.is_archived}}), 201


@learner_bp.route("/projects/<int:project_id>/archive", methods=["POST"])
@login_required
def archive_project(project_id):
    proj = SavedProject.query.get_or_404(project_id)
    if proj.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    proj.is_archived = True
    proj.archived_at = utcnow()
    db.session.commit()
    return jsonify({"project": {"id": proj.id, "title": proj.title, "is_archived": proj.is_archived}}), 200


@learner_bp.route("/projects/<int:project_id>/restore", methods=["POST"])
@login_required
def restore_project(project_id):
    proj = SavedProject.query.get_or_404(project_id)
    if proj.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    proj.is_archived = False
    proj.archived_at = None
    db.session.commit()
    return jsonify({"project": {"id": proj.id, "title": proj.title, "is_archived": proj.is_archived}}), 200


# --- Portfolio ---
@learner_bp.route("/portfolio", methods=["GET", "PUT"])
@login_required
def manage_portfolio():
    portfolio = Portfolio.query.filter_by(user_id=g.current_user.id).first()
    if request.method == "GET":
        return jsonify({"portfolio": portfolio.to_private_dict() if portfolio else None}), 200

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400

    headline = (data.get("headline") or "").strip()[:160]
    summary = (data.get("summary") or "").strip()[:3000]
    is_public = bool(data.get("is_public", False))
    public_slug = (data.get("public_slug") or "").strip().lower() or None

    if public_slug and (len(public_slug) > 80 or not SLUG_REGEX.match(public_slug)):
        return jsonify({"error": "Invalid public slug."}), 400

    if not portfolio:
        portfolio = Portfolio(user_id=g.current_user.id)
        db.session.add(portfolio)

    portfolio.headline = headline
    portfolio.summary = summary
    portfolio.is_public = is_public
    portfolio.public_slug = public_slug
    db.session.commit()
    return jsonify({"portfolio": portfolio.to_private_dict()}), 200


@public_bp.route("/portfolio/<string:slug>", methods=["GET"])
def public_portfolio(slug):
    if not SLUG_REGEX.match(slug):
        return jsonify({"error": "Not found."}), 404
    portfolio = Portfolio.query.filter_by(public_slug=slug, is_public=True).first()
    if not portfolio:
        return jsonify({"error": "Not found."}), 404
    return jsonify({"portfolio": portfolio.to_public_dict()}), 200


# --- Notifications ---
@learner_bp.route("/notifications", methods=["GET"])
@login_required
def notifications():
    items = Notification.query.filter_by(user_id=g.current_user.id).order_by(Notification.created_at.desc()).all()
    return jsonify({"notifications": [n.to_dict() for n in items]}), 200


@learner_bp.route("/notifications/<int:notif_id>/read", methods=["POST"])
@login_required
def mark_notification_read(notif_id):
    notif = Notification.query.get_or_404(notif_id)
    if notif.user_id != g.current_user.id:
        return jsonify({"error": "Forbidden."}), 403
    notif.is_read = True
    db.session.commit()
    return jsonify({"notification": notif.to_dict()}), 200
