from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, UnauthorizedError
from app.core.security import (
    generate_csrf_token,
    generate_session_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.session import UserSession
from app.models.user import User
from app.models.user_preference import UserPreference


def register_user(db: Session, *, username: str, email: str, password: str) -> User:
    """Register a new console user inside a transaction."""
    clean_username = username.strip()
    clean_email = email.strip().lower()

    if db.query(User).filter(User.username == clean_username).first():
        raise ConflictError("Username already exists.", code="USERNAME_EXISTS")
    if db.query(User).filter(User.email == clean_email).first():
        raise ConflictError("Email already registered.", code="EMAIL_EXISTS")

    user = User(
        username=clean_username,
        email=clean_email,
        password_hash=hash_password(password),
    )
    db.add(user)
    db.flush()
    db.add(UserPreference(user_id=user.id, theme_mode="light", table_page_size=25))
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(
    db: Session,
    *,
    identifier: str,
    password: str,
    ttl_hours: int,
) -> tuple[User, str, str, UserSession]:
    """Verify credentials (email or username) and persist a hashed session in SQLite."""
    cleaned = identifier.strip()
    user = (
        db.query(User)
        .filter((User.email == cleaned.lower()) | (User.username == cleaned))
        .first()
    )
    if not user or not verify_password(password, user.password_hash):
        raise UnauthorizedError("Invalid email or password.", code="INVALID_CREDENTIALS")

    now = datetime.now(timezone.utc)
    # Opportunistically prune expired sessions for this user
    db.query(UserSession).filter(
        UserSession.user_id == user.id,
        UserSession.expires_at <= now,
    ).delete(synchronize_session=False)

    raw_token = generate_session_token()
    csrf_token = generate_csrf_token()
    expires_at = now + timedelta(hours=ttl_hours)
    session_row = UserSession(
        user_id=user.id,
        token_hash=hash_token(raw_token),
        expires_at=expires_at,
    )
    db.add(session_row)
    db.commit()
    db.refresh(session_row)
    return user, raw_token, csrf_token, session_row


def revoke_session(db: Session, raw_token: str | None) -> None:
    """Delete an existing persistent session token from SQLite."""
    if not raw_token:
        return
    token_digest = hash_token(raw_token)
    db.query(UserSession).filter(UserSession.token_hash == token_digest).delete(
        synchronize_session=False
    )
    db.commit()
