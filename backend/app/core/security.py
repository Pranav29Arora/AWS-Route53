import hashlib
import hmac
import secrets


def hash_password(password: str, salt: str | None = None) -> str:
    """Hash a password using PBKDF2-HMAC-SHA256 with a random salt."""
    actual_salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        actual_salt.encode("utf-8"),
        100_000,
    ).hex()
    return f"{actual_salt}${digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a stored PBKDF2 hash."""
    if "$" not in stored_hash:
        return False
    salt, expected_digest = stored_hash.split("$", 1)
    computed = hash_password(password, salt=salt).split("$", 1)[1]
    return hmac.compare_digest(computed, expected_digest)


def generate_session_token() -> str:
    """Generate a cryptographically random URL-safe session token."""
    return secrets.token_urlsafe(32)


def generate_csrf_token() -> str:
    """Generate a cryptographically random CSRF token."""
    return secrets.token_urlsafe(24)


def hash_token(token: str) -> str:
    """Hash a session token with SHA-256 before storing in SQLite."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()
