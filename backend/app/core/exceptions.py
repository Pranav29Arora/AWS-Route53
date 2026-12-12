from typing import Any


class AppError(Exception):
    """Base application exception rendered into structured JSON error payloads."""

    def __init__(
        self,
        message: str,
        status_code: int = 400,
        code: str = "BAD_REQUEST",
        details: Any = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code
        self.details = details


class UnauthorizedError(AppError):
    def __init__(self, message: str = "Authentication required", code: str = "UNAUTHORIZED") -> None:
        super().__init__(message=message, status_code=401, code=code)


class ForbiddenError(AppError):
    def __init__(self, message: str = "Access denied", code: str = "FORBIDDEN") -> None:
        super().__init__(message=message, status_code=403, code=code)


class NotFoundError(AppError):
    def __init__(self, message: str = "Resource not found", code: str = "NOT_FOUND") -> None:
        super().__init__(message=message, status_code=404, code=code)


class ConflictError(AppError):
    def __init__(self, message: str = "Resource conflict", code: str = "CONFLICT") -> None:
        super().__init__(message=message, status_code=409, code=code)


class DomainValidationError(AppError):
    def __init__(
        self,
        message: str = "Invalid domain or DNS record input",
        code: str = "VALIDATION_ERROR",
        details: Any = None,
    ) -> None:
        super().__init__(message=message, status_code=422, code=code, details=details)
