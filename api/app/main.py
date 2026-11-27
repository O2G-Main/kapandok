from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import Settings
from app.errors import install_error_handlers
from app.routers.fixtures import router as fixture_router
from app.routers.meta import meta_router


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings()
    app = FastAPI(title="KapanDok API", version="1")
    install_error_handlers(app)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.frontend_origins,
        allow_methods=["GET", "POST", "PUT"],
        allow_headers=["Authorization", "Content-Type", "X-Demo-Role"],
    )
    app.include_router(meta_router(settings), prefix="/api/v1")
    if settings.mode == "demo":
        app.include_router(fixture_router, prefix="/api/v1")
    return app


app = create_app()
