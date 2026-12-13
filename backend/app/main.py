from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.db.init_db import init_db
from app.db.seed import seed_database
from app.db.session import SessionLocal
from app.routers.auth import router as auth_router
from app.routers.dns_records import router as dns_records_router
from app.routers.health import router as health_router
from app.routers.hosted_zones import router as hosted_zones_router
from app.routers.preferences import router as preferences_router

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Run SQLite migrations and optional idempotent seed on startup."""
    init_db()
    if settings.auto_seed:
        with SessionLocal() as db:
            seed_database(db)
    yield


def create_app(*, run_startup_tasks: bool = True) -> FastAPI:
    """Create and configure the FastAPI application instance."""
    app = FastAPI(
        title=settings.app_name,
        version="0.2.0",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        lifespan=lifespan if run_startup_tasks else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        payload = {"detail": exc.message, "code": exc.code}
        if exc.details is not None:
            payload["errors"] = exc.details
        return JSONResponse(status_code=exc.status_code, content=payload)

    @app.exception_handler(HTTPException)
    async def handle_http_exception(_request: Request, exc: HTTPException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": str(exc.detail), "code": f"HTTP_{exc.status_code}"},
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content={
                "detail": "Request validation failed.",
                "code": "VALIDATION_ERROR",
                "errors": [
                    {key: error[key] for key in ("loc", "msg", "type")}
                    for error in exc.errors()
                ],
            },
        )

    @app.exception_handler(IntegrityError)
    async def handle_integrity_error(_request: Request, _exc: IntegrityError) -> JSONResponse:
        return JSONResponse(
            status_code=409,
            content={
                "detail": "Database constraint conflict.",
                "code": "INTEGRITY_CONFLICT",
            },
        )

    app.include_router(health_router, prefix=settings.api_prefix)
    app.include_router(auth_router, prefix=settings.api_prefix)
    app.include_router(preferences_router, prefix=settings.api_prefix)
    app.include_router(hosted_zones_router, prefix=settings.api_prefix)
    app.include_router(dns_records_router, prefix=settings.api_prefix)

    @app.get("/", include_in_schema=False)
    def root() -> dict[str, str]:
        return {
            "service": settings.app_name,
            "health": f"{settings.api_prefix}/health",
            "docs": "/docs",
        }

    return app


app = create_app()
