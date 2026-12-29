import functools
import logging
import re
from urllib.parse import urlparse

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, VerificationError, InvalidHashError
from flask import g, jsonify, request, session

from backend.models import User

# Argon2id configuration (OWASP recommended parameters)
_ph = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=4, hash_len=32, salt_len=16)

EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")
SLUG_REGEX = re.compile(r"^[a-z0-9-]+$")


def hash_password(password: str) -> str:
    """Hash a plaintext password using Argon2id."""
    return _ph.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    """Verify a plaintext password against an Argon2id hash."""
    try:
        return _ph.verify(password_hash, password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def validate_password_strength(password: str) -> tuple[bool, str]:
    """Enforce server-side password complexity."""
    if not isinstance(password, str) or len(password) < 10:
        return False, "Password must be at least 10 characters long."
    if len(password) > 128:
        return False, "Password must not exceed 128 characters."
    if not re.search(r"[A-Z]", password):
        return False, "Password must include at least one uppercase letter."
    if not re.search(r"[a-z]", password):
        return False, "Password must include at least one lowercase letter."
    if not re.search(r"\d", password):
        return False, "Password must include at least one digit."
    if not re.search(r"[!@#$%^&*(),.?\":{}|<>_\-+=\[\]\\/'`~;]", password):
        return False, "Password must include at least one special character."
    return True, ""


def validate_email(email: str) -> bool:
    """Validate email format and length."""
    if not isinstance(email, str) or len(email) > 254:
        return False
    return bool(EMAIL_REGEX.match(email.strip()))


def validate_url(url: str) -> bool:
    """Allow only http/https URLs with a valid netloc."""
    if not isinstance(url, str) or len(url) > 500:
        return False
    if url == "":
        return True
    parsed = urlparse(url)
    return parsed.scheme in ("http", "https") and bool(parsed.netloc)


def validate_int_id(value) -> int | None:
    """Parse a positive integer ID safely."""
    try:
        iv = int(value)
        return iv if iv > 0 else None
    except (TypeError, ValueError):
        return None


def validate_pagination(page_raw, per_page_raw, max_per_page=50) -> tuple[int, int]:
    """Clamp pagination parameters to safe ranges."""
    try:
        page = max(1, int(page_raw or 1))
    except (TypeError, ValueError):
        page = 1
    try:
        per_page = min(max_per_page, max(1, int(per_page_raw or 20)))
    except (TypeError, ValueError):
        per_page = 20
    return page, per_page


def pagination_meta(pagination) -> dict:
    """Return standardized pagination metadata from a SQLAlchemy Pagination object."""
    return {
        "total": pagination.total,
        "page": pagination.page,
        "per_page": pagination.per_page,
        "pages": pagination.pages,
    }


def rotate_session(user: User) -> None:
    """Clear existing session data to prevent fixation and bind new server-side session."""
    session.clear()
    session.permanent = True
    session["user_id"] = user.id
    session["role"] = user.role
    session["session_version"] = user.session_version


def load_current_user() -> User | None:
    """Load and validate the authenticated user from the server-side session."""
    user_id = session.get("user_id")
    session_version = session.get("session_version")
    if not user_id or not session_version:
        return None
    user = User.query.get(user_id)
    if not user or user.session_version != session_version:
        session.clear()
        return None
    return user


def login_required(fn):
    """Require an authenticated server-side session."""
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        if g.current_user is None:
            return jsonify({"error": "Authentication required."}), 401
        return fn(*args, **kwargs)
    return wrapper


def require_role(*roles):
    """Require an authenticated user with one of the specified roles."""
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            if g.current_user is None:
                return jsonify({"error": "Authentication required."}), 401
            if g.current_user.role not in roles:
                return jsonify({"error": "Forbidden."}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def apply_security_headers(response):
    """Attach mandatory security headers to every response."""
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' https://cdn.jsdelivr.net; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data:; "
        "frame-ancestors 'none'; "
        "base-uri 'self'; "
        "form-action 'self'"
    )
    if request.is_secure:
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


class RedactingFilter(logging.Filter):
    """Prevent accidental logging of secrets, tokens, or passwords."""
    SENSITIVE_KEYS = ("password", "token", "secret", "csrf", "authorization", "cookie")

    def filter(self, record: logging.LogRecord) -> bool:
        msg = str(record.getMessage()).lower()
        for key in self.SENSITIVE_KEYS:
            if key in msg:
                record.msg = "[REDACTED SENSITIVE LOG ENTRY]"
                record.args = ()
                break
        return True
