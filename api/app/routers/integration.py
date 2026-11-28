from time import perf_counter

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text

from app.adapters.simrs import read
from app.db import execute, pack, rows
from app.persistence import (
    admin,
    admin_user,
    db_session,
    record_command,
)

router = APIRouter(dependencies=[Depends(admin)])


@router.get("/integrasi")
def sources(db=db_session):
    return rows(db, "SELECT * FROM integrasi ORDER BY id")


def inspect(db, adapter, sync):
    if adapter not in ("fhir", "csv"):
        raise HTTPException(404, "Adapter tidak ditemukan")
    start = perf_counter()
    try:
        resources = read(adapter)
    except (OSError, ValueError, KeyError) as exc:
        execute(
            db,
            "UPDATE integrasi SET status='galat',galat=:error WHERE id=:id",
            id=adapter,
            error=str(exc),
        )
        return {"ok": False, "text": "Sumber dummy tidak dapat dibaca"}
    if sync:
        execute(db, "DELETE FROM sumber_resource WHERE adapter=:id", id=adapter)
        db.execute(
            text(
                "INSERT INTO sumber_resource VALUES (:adapter,:key,:kind,cast(:v as jsonb))"
            ),
            [
                {
                    "adapter": adapter,
                    "key": r["id"],
                    "kind": r["resourceType"],
                    "v": pack(r),
                }
                for r in resources
            ],
        )
    elapsed = round((perf_counter() - start) * 1000)
    result = rows(
        db,
        """UPDATE integrasi SET status='dummy',galat=NULL,latency_ms=:ms,
        last_sync=CASE WHEN :sync THEN now() ELSE last_sync END WHERE id=:id
        RETURNING id,status,last_sync::text,latency_ms""",
        id=adapter,
        ms=elapsed,
        sync=sync,
    )[0]
    return {
        **result,
        "ok": True,
        "text": "Sumber sintesis terbaca",
        "jumlah_resource": len(resources),
    }


@router.post("/integrasi/{adapter}/test")
def test(adapter: str, user=admin_user, run=record_command, db=db_session):
    return run(
        user,
        "source.tested",
        "Adapter dummy diuji",
        {},
        lambda: inspect(db, adapter, False),
    )


@router.post("/integrasi/{adapter}/sync")
def sync(adapter: str, user=admin_user, run=record_command, db=db_session):
    return run(
        user,
        "source.synced",
        "Sumber sintesis disinkronkan",
        {},
        lambda: inspect(db, adapter, True),
    )
