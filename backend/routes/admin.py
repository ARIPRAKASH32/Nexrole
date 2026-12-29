from flask import Blueprint, jsonify, request

from backend.extensions import db
from backend.models import Career, Skill, User
from backend.security import SLUG_REGEX, pagination_meta, require_role, validate_pagination

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


@admin_bp.route("/users", methods=["GET"])
@require_role("admin")
def list_users():
    page, per_page = validate_pagination(request.args.get("page"), request.args.get("per_page"))
    search = (request.args.get("q") or "").strip()[:100]

    query = User.query
    if search:
        # Parameterized LIKE query via SQLAlchemy ORM (safe against SQLi)
        query = query.filter(User.email.ilike(f"%{search}%") | User.full_name.ilike(f"%{search}%"))

    items = query.order_by(User.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)
    return jsonify({
        "users": [
            {"id": u.id, "email": u.email, "role": u.role, "full_name": u.full_name}
            for u in items.items
        ],
        **pagination_meta(items),
    }), 200


@admin_bp.route("/careers", methods=["GET", "POST"])
@require_role("admin")
def manage_careers():
    if request.method == "GET":
        careers = Career.query.all()
        return jsonify({"careers": [{"id": c.id, "slug": c.slug, "title": c.title} for c in careers]}), 200

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400
    slug = (data.get("slug") or "").strip().lower()
    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()[:2000]
    if not slug or not SLUG_REGEX.match(slug) or not title or len(title) > 150:
        return jsonify({"error": "Invalid career data."}), 400

    if Career.query.filter_by(slug=slug).first():
        return jsonify({"error": "Career slug already exists."}), 409

    career = Career(slug=slug, title=title, description=description)
    db.session.add(career)
    db.session.commit()
    return jsonify({"career": {"id": career.id, "slug": career.slug, "title": career.title}}), 201


@admin_bp.route("/skills", methods=["GET", "POST"])
@require_role("admin")
def manage_skills():
    if request.method == "GET":
        skills = Skill.query.all()
        return jsonify({"skills": [{"id": s.id, "name": s.name, "category": s.category} for s in skills]}), 200

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload."}), 400
    name = (data.get("name") or "").strip()
    category = (data.get("category") or "general").strip()[:80]
    if not name or len(name) > 100:
        return jsonify({"error": "Invalid skill name."}), 400

    if Skill.query.filter_by(name=name).first():
        return jsonify({"error": "Skill already exists."}), 409

    skill = Skill(name=name, category=category)
    db.session.add(skill)
    db.session.commit()
    return jsonify({"skill": {"id": skill.id, "name": skill.name, "category": skill.category}}), 201
