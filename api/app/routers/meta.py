from fastapi import APIRouter

from app.config import Settings
from app.fixtures import SEED
from app.schemas import Meta


def meta_router(settings: Settings) -> APIRouter:
    router = APIRouter()

    @router.get("/meta")
    def meta() -> Meta:
        return Meta(
            mode=settings.mode,
            date="2026-11-09",
            now=SEED["snapshot"],
            horizon=120,
            snapshot_label="Data simulasi",
        )

    return router
