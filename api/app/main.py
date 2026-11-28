from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import create_engine

from app.config import Settings
from app.errors import install_error_handlers
from app.routers.fixtures import router as fixture_router
from app.routers.meta import meta_router


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings()
    engine = (
        create_engine(settings.database_url, pool_pre_ping=True)
        if settings.database_url
        else None
    )

    @asynccontextmanager
    async def lifespan(app):
        from app.worker import start_worker

        worker = (
            start_worker(engine)
            if engine is not None and settings.mode == "demo"
            else None
        )
        try:
            yield
        finally:
            if worker:
                worker.cancel()
                import asyncio

                await asyncio.gather(worker, return_exceptions=True)
            if engine is not None:
                engine.dispose()

    app = FastAPI(title="KapanDok API", version="1", lifespan=lifespan)
    app.state.settings = settings
    app.state.engine = engine

    @app.middleware("http")
    async def reject_demo_header(request: Request, call_next):
        if settings.mode == "live" and "x-demo-role" in request.headers:
            return JSONResponse(
                {
                    "error": {
                        "code": "BAD_REQUEST",
                        "message": "Header demo hanya berlaku dalam mode demo",
                    }
                },
                status_code=400,
            )
        return await call_next(request)

    install_error_handlers(app)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.frontend_origins,
        allow_methods=["GET", "POST", "PUT"],
        allow_headers=[
            "Authorization",
            "Content-Type",
            "X-Demo-Role",
            "Idempotency-Key",
            "Last-Event-ID",
        ],
    )
    if settings.mode == "demo" and settings.graph_password:
        from app.impact_graph import router as graph_router

        app.include_router(graph_router, prefix="/api/v1")
    app.include_router(meta_router(settings), prefix="/api/v1")
    if engine is not None:
        from app.routers.assistant import router as assistant
        from app.routers.database import demo, management, protected, router
        from app.routers.integration import router as integration
        from app.routers.plans import router as plans

        for routes in (router, protected, management, plans, integration, assistant):
            app.include_router(routes, prefix="/api/v1")
        if settings.mode == "demo":
            app.include_router(demo, prefix="/api/v1")
    elif settings.mode == "demo":
        app.include_router(fixture_router, prefix="/api/v1")
    return app


app = create_app()
