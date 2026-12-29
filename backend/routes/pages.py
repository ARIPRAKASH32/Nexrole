import os
from flask import Blueprint, current_app, g, redirect, send_from_directory

pages_bp = Blueprint("pages", __name__)


def _frontend_dir() -> str:
    return os.path.abspath(os.path.join(current_app.root_path, "..", "frontend"))


@pages_bp.route("/")
def index():
    return send_from_directory(_frontend_dir(), "index.html")


@pages_bp.route("/public/<path:filename>")
def public_pages(filename):
    return send_from_directory(os.path.join(_frontend_dir(), "public"), filename)


@pages_bp.route("/assets/<path:filename>")
def assets(filename):
    return send_from_directory(os.path.join(_frontend_dir(), "assets"), filename)


@pages_bp.route("/learner/<path:filename>")
def learner_pages(filename):
    if g.current_user is None:
        return redirect("/public/login.html")
    return send_from_directory(os.path.join(_frontend_dir(), "learner"), filename)


@pages_bp.route("/admin/<path:filename>")
def admin_pages(filename):
    if g.current_user is None:
        return redirect("/public/login.html")
    if g.current_user.role != "admin":
        return "Forbidden", 403
    return send_from_directory(os.path.join(_frontend_dir(), "admin"), filename)
