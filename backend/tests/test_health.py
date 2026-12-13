from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.security import hash_token
from app.models.session import UserSession


def test_health_and_docs(client: TestClient) -> None:
    """Ensure health endpoint and Swagger docs are available."""
    health = client.get("/api/health")
    assert health.status_code == 200
    payload = health.json()
    assert payload["status"] == "ok"
    assert payload["database"] == "connected"

    docs = client.get("/docs")
    assert docs.status_code == 200


def test_auth_lifecycle_csrf_and_session_expiration(
    client: TestClient, db_session: Session
) -> None:
    """Verify register, login, invalid login, cookie session, CSRF, expiration, and logout."""
    unauth = client.get("/api/hosted-zones")
    assert unauth.status_code == 401
    assert unauth.json()["code"] == "AUTH_REQUIRED"

    reg = client.post(
        "/api/auth/register",
        json={
            "username": "devuser",
            "email": "devuser@example.com",
            "password": "StrongPassword1!",
        },
    )
    assert reg.status_code == 201
    reg_body = reg.json()
    assert "password_hash" not in reg_body
    assert reg_body["username"] == "devuser"

    # Invalid login
    bad_login = client.post(
        "/api/auth/login",
        json={"email": "devuser@example.com", "password": "WrongPassword!"},
    )
    assert bad_login.status_code == 401
    assert bad_login.json()["code"] == "INVALID_CREDENTIALS"

    # Successful login via email
    login = client.post(
        "/api/auth/login",
        json={"email": "devuser@example.com", "password": "StrongPassword1!"},
    )
    assert login.status_code == 200
    login_body = login.json()
    assert "password_hash" not in login_body["user"]
    assert "access_token" not in login_body
    assert login_body["user"]["email"] == "devuser@example.com"

    # Verify HttpOnly session cookie + CSRF cookie set, and only hashed token stored in DB
    raw_session = client.cookies.get("r53_session")
    csrf_cookie = client.cookies.get("r53_csrf")
    assert raw_session
    assert csrf_cookie
    stored_session = (
        db_session.query(UserSession)
        .filter(UserSession.token_hash == hash_token(raw_session))
        .first()
    )
    assert stored_session is not None
    assert stored_session.token_hash != raw_session

    # Authenticated /api/auth/me
    me = client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["user"]["username"] == "devuser"

    # Browser-style mutation without X-CSRF-Token must fail with 403
    csrf_fail = client.post(
        "/api/hosted-zones",
        json={"name": "csrf-blocked.com", "zone_type": "PUBLIC"},
        headers={"Origin": "http://localhost:3000"},
    )
    assert csrf_fail.status_code == 403
    assert csrf_fail.json()["code"] == "CSRF_FAILED"

    # Disallowed Origin must fail with 403
    bad_origin = client.post(
        "/api/hosted-zones",
        json={"name": "evil-origin.com", "zone_type": "PUBLIC"},
        headers={"Origin": "https://evil.example", "X-CSRF-Token": csrf_cookie},
    )
    assert bad_origin.status_code == 403

    # Valid Origin + matching X-CSRF-Token succeeds
    csrf_ok = client.post(
        "/api/hosted-zones",
        json={"name": "csrf-allowed.com", "zone_type": "PUBLIC"},
        headers={"Origin": "http://localhost:3000", "X-CSRF-Token": csrf_cookie},
    )
    assert csrf_ok.status_code == 201

    # Logout invalidates session in SQLite
    logout = client.post(
        "/api/auth/logout",
        headers={"Origin": "http://localhost:3000", "X-CSRF-Token": csrf_cookie},
    )
    assert logout.status_code == 204
    assert client.get("/api/auth/me").status_code == 401

    # Re-login and test session expiration
    assert (
        client.post(
            "/api/auth/login",
            json={"email": "devuser@example.com", "password": "StrongPassword1!"},
        ).status_code
        == 200
    )
    new_raw = client.cookies.get("r53_session")
    assert new_raw
    row = (
        db_session.query(UserSession)
        .filter(UserSession.token_hash == hash_token(new_raw))
        .first()
    )
    assert row is not None
    row.expires_at = datetime.now(timezone.utc) - timedelta(minutes=5)
    db_session.commit()

    expired_me = client.get("/api/auth/me")
    assert expired_me.status_code == 401
    assert expired_me.json()["code"] == "SESSION_EXPIRED"


def test_invalid_login_payload_is_safe(client: TestClient) -> None:
    for password in ("synthetic-marker", "synthetic-marker" * 10):
        result = client.post("/api/auth/login", json={"password": password})
        assert result.status_code == 422
        assert result.json()["code"] == "VALIDATION_ERROR"
        assert "synthetic-marker" not in result.text
