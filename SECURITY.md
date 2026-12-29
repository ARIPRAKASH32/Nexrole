# Nexrole Security Architecture & Controls

## 1. Authentication & Password Security
- **Password Hashing:** Argon2id via `argon2-cffi` (`time_cost=3`, `memory_cost=65536`, `parallelism=4`). Plaintext passwords are never stored, logged, or returned in API responses.
- **Password Strength:** Enforced server-side (minimum 10 characters, uppercase, lowercase, digit, special character).
- **Generic Login Errors:** All failed login attempts (unknown email, wrong password) return `"Invalid email or password."` with HTTP 401.
- **Rate Limiting:** `Flask-Limiter` protects `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/change-email`, and `/api/auth/change-password` (HTTP 429 on limit exceeded). Development uses `memory://`; production must configure a shared backend (e.g., Redis) via `RATELIMIT_STORAGE_URI`.
- **Sensitive Account Changes:** Changing email or password requires current password verification. Changing password increments `session_version` to invalidate all other active sessions.

## 2. Session Management
- Server-managed Flask sessions with `HttpOnly=True`, `SameSite=Lax`, `PERMANENT_SESSION_LIFETIME=2 hours`, and `SESSION_COOKIE_SECURE=True` in `ProductionConfig`.
- Session fixation is prevented by calling `session.clear()` (`rotate_session`) upon authentication and password change.

## 3. Authorization & Ownership (RBAC & IDOR Prevention)
- Server-side `@login_required` and `@require_role("admin")` decorators protect all learner and admin APIs as well as `/learner/*` and `/admin/*` HTML routes.
- Public registration always assigns `role="learner"`.
- Every learner resource (profile, resumes, assessments, roadmaps, projects, portfolio, notifications) verifies `resource.user_id == g.current_user.id` before returning or modifying data.

## 4. Input Validation, SQLi, XSS, & CSRF
- **Input Validation:** Strict server-side type, length, format, and allowlist checks (email, URLs restricted to `http`/`https`, positive integer IDs, bounded pagination).
- **SQL Injection Prevention:** All database queries use SQLAlchemy ORM parameterized queries.
- **XSS Prevention:** API responses are JSON; security headers restrict script execution.
- **CSRF Protection:** `Flask-WTF` `CSRFProtect` is enabled globally for all state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`). Clients fetch a token from `/api/auth/csrf-token` and send `X-CSRFToken`.

## 5. File Upload Security
- Resumes are restricted to `.pdf` and `.docx` with MIME type and magic-byte signature verification.
- Profile avatars are restricted to `.png`, `.jpg`, `.jpeg`, `.webp` with magic-byte verification.
- Maximum upload size is enforced via `MAX_CONTENT_LENGTH` (5 MB default).
- Files are renamed with `secrets.token_hex(16)` and stored outside `frontend/` in `instance/uploads` with path-traversal checks.

## 6. Secret Management, Privacy, & Logging
- Secrets (`SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) are loaded from environment variables (`.env` is gitignored; `.env.example` provides placeholders).
- Public portfolio endpoints return only `headline`, `summary`, and `public_slug`.
- `RedactingFilter` prevents accidental logging of passwords, tokens, or secrets.

## 7. Deployment & Dependency Security
- `ProductionConfig` enforces `DEBUG=False`, `SESSION_COOKIE_SECURE=True`, and requires `SECRET_KEY`.
- `wsgi.py` uses `waitress` as the production WSGI server.
- Security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) are applied to every response.
- CORS is disabled by default (same-origin) and restricted to `CORS_ALLOWED_ORIGINS` when configured.
- Dependencies are pinned in `requirements.txt` and audited with `pip-audit -r requirements.txt`.

## 8. Known Limitations
- **Email Delivery & Verification:** Outbound SMTP/email delivery is not configured. `/api/auth/forgot-password` returns a generic response without sending email, `/api/auth/reset-password` returns HTTP 501, and `/api/auth/change-email` updates the email without email verification.
- **HTTPS:** TLS termination and HTTP-to-HTTPS redirection must be configured at the reverse proxy / deployment layer.
