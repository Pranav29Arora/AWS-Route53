from datetime import datetime, timezone

from fastapi import APIRouter, Cookie, Depends, Header, Request, Response, status
from sqlalchemy.orm import Session

from app.auth.dependencies import (
    extract_session_token,
    get_current_session_and_user,
    verify_csrf_protection,
)
from app.core.config import get_settings
from app.core.security import generate_csrf_token
from app.db.session import get_db
from app.models.session import UserSession
from app.models.user import User
from app.schemas.auth import (
    AuthSessionResponse,
    LoginRequest,
    RegisterRequest,
    UserOut,
)
from app.services.auth_service import authenticate_user, register_user, revoke_session

router = APIRouter(prefix="/auth", tags=["Authentication"])
settings = get_settings()


def _set_auth_cookies(
    response: Response,
    *,
    raw_token: str,
    csrf_token: str,
    expires_at: datetime,
) -> None:
    max_age = settings.session_ttl_hours * 3600
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    expires_utc = expires_at.astimezone(timezone.utc)
    response.set_cookie(
        key=settings.session_cookie_name,
        value=raw_token,
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=settings.is_cookie_secure,
        max_age=max_age,
        expires=expires_utc,
        path="/",
    )
    response.set_cookie(
        key=settings.csrf_cookie_name,
        value=csrf_token,
        httponly=False,
        samesite=settings.cookie_samesite,
        secure=settings.is_cookie_secure,
        max_age=max_age,
        expires=expires_utc,
        path="/",
    )


def _clear_auth_cookies(response: Response) -> None:
    response.delete_cookie(
        key=settings.session_cookie_name,
        path="/",
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=settings.is_cookie_secure,
    )
    response.delete_cookie(
        key=settings.csrf_cookie_name,
        path="/",
        httponly=False,
        samesite=settings.cookie_samesite,
        secure=settings.is_cookie_secure,
    )


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> UserOut:
    """Register a mock console user account."""
    user = register_user(
        db,
        username=payload.username,
        email=payload.email,
        password=payload.password,
    )
    return UserOut.model_validate(user)


@router.post("/login", response_model=AuthSessionResponse)
def login(
    payload: LoginRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthSessionResponse:
    """Authenticate credentials, persist session in SQLite, and set HttpOnly cookie."""
    identifier = (payload.email or payload.username or "").strip()
    user, raw_token, csrf_token, session_row = authenticate_user(
        db,
        identifier=identifier,
        password=payload.password,
        ttl_hours=settings.session_ttl_hours,
    )
    _set_auth_cookies(
        response,
        raw_token=raw_token,
        csrf_token=csrf_token,
        expires_at=session_row.expires_at,
    )
    return AuthSessionResponse(
        user=UserOut.model_validate(user),
        expires_at=session_row.expires_at,
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    r53_session: str | None = Cookie(default=None, alias=settings.session_cookie_name),
    r53_csrf: str | None = Cookie(default=None, alias=settings.csrf_cookie_name),
    x_csrf_token: str | None = Header(default=None, alias="X-CSRF-Token"),
    authorization: str | None = Header(default=None),
) -> None:
    """Revoke the active SQLite session and clear session cookies."""
    verify_csrf_protection(
        request,
        cookie_session=r53_session,
        csrf_cookie=r53_csrf,
        csrf_header=x_csrf_token,
    )
    raw_token = extract_session_token(r53_session, authorization)
    revoke_session(db, raw_token)
    _clear_auth_cookies(response)


@router.get("/me", response_model=AuthSessionResponse)
def get_me(
    response: Response,
    r53_csrf: str | None = Cookie(default=None, alias=settings.csrf_cookie_name),
    session_and_user: tuple[UserSession, User] = Depends(get_current_session_and_user),
) -> AuthSessionResponse:
    """Return the currently authenticated user's profile and session expiration."""
    session_row, current_user = session_and_user
    if not r53_csrf:
        response.set_cookie(
            key=settings.csrf_cookie_name,
            value=generate_csrf_token(),
            httponly=False,
            samesite=settings.cookie_samesite,
            secure=settings.is_cookie_secure,
            max_age=settings.session_ttl_hours * 3600,
            path="/",
        )
    return AuthSessionResponse(
        user=UserOut.model_validate(current_user),
        expires_at=session_row.expires_at,
    )
