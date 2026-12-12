from datetime import datetime, timezone
import hmac

from fastapi import Cookie, Depends, Header, Request
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import hash_token
from app.db.session import get_db
from app.models.session import UserSession
from app.models.user import User

settings = get_settings()

_MUTATING_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


def extract_session_token(
    cookie_token: str | None,
    authorization: str | None,
) -> str | None:
    """Extract raw session token from HttpOnly cookie or Authorization Bearer header."""
    if cookie_token:
        return cookie_token
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip()
    return None


def verify_csrf_protection(
    request: Request,
    *,
    cookie_session: str | None,
    csrf_cookie: str | None,
    csrf_header: str | None,
) -> None:
    """Enforce Origin, Sec-Fetch-Site, and double-submit CSRF validation for mutating requests."""
    if request.method.upper() not in _MUTATING_METHODS:
        return

    sec_fetch_site = request.headers.get("sec-fetch-site")
    if sec_fetch_site and sec_fetch_site.lower() == "cross-site":
        raise ForbiddenError("Cross-site state-changing request rejected.", code="CSRF_FAILED")

    origin = request.headers.get("origin")
    if origin:
        host = request.headers.get("host")
        allowed_origins = set(settings.cors_origins)
        if host:
            allowed_origins.update({f"http://{host}", f"https://{host}"})
        if origin not in allowed_origins:
            raise ForbiddenError("Origin not allowed for state-changing request.", code="CSRF_FAILED")

    # Enforce double-submit CSRF token when a browser sends Origin with a cookie session,
    # or whenever X-CSRF-Token is supplied explicitly.
    if cookie_session and (origin is not None or csrf_header is not None):
        if not csrf_cookie or not csrf_header or not hmac.compare_digest(csrf_cookie, csrf_header):
            raise ForbiddenError("Missing or invalid CSRF token.", code="CSRF_FAILED")


def get_current_session_and_user(
    request: Request,
    db: Session = Depends(get_db),
    r53_session: str | None = Cookie(default=None, alias=settings.session_cookie_name),
    r53_csrf: str | None = Cookie(default=None, alias=settings.csrf_cookie_name),
    x_csrf_token: str | None = Header(default=None, alias="X-CSRF-Token"),
    authorization: str | None = Header(default=None),
) -> tuple[UserSession, User]:
    """Validate CSRF, persistent SQLite session, expiration, and return (session, user)."""
    verify_csrf_protection(
        request,
        cookie_session=r53_session,
        csrf_cookie=r53_csrf,
        csrf_header=x_csrf_token,
    )

    raw_token = extract_session_token(r53_session, authorization)
    if not raw_token:
        raise UnauthorizedError("Authentication required.", code="AUTH_REQUIRED")

    token_digest = hash_token(raw_token)
    session_row = (
        db.query(UserSession).filter(UserSession.token_hash == token_digest).first()
    )
    if not session_row:
        raise UnauthorizedError("Invalid or expired session.", code="INVALID_SESSION")

    expires_at = session_row.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at <= datetime.now(timezone.utc):
        db.delete(session_row)
        db.commit()
        raise UnauthorizedError("Session expired.", code="SESSION_EXPIRED")

    user = db.query(User).filter(User.id == session_row.user_id).first()
    if not user:
        raise UnauthorizedError("Account not found.", code="USER_NOT_FOUND")
    return session_row, user


def get_current_user(
    session_and_user: tuple[UserSession, User] = Depends(get_current_session_and_user),
) -> User:
    """Dependency returning the authenticated User model."""
    return session_and_user[1]
