import hashlib
from uuid import UUID

from fastapi import Depends, Header, HTTPException, Request

from app.auth import identity
from app.db import lock_workspace, pack, rows, scalar


def connection(request: Request):
    with request.app.state.engine.begin() as db:
        yield db


db_session = Depends(connection, scope="function")
key_header = Header(None)


def staff(request: Request, db=db_session):
    return identity(request, db)


staff_user = Depends(staff)


def admin(user=staff_user):
    if user["role"] != "admin":
        raise HTTPException(403, "Halaman khusus admin")
    return user


def simulator(request: Request):
    if request.app.state.settings.mode != "demo":
        raise HTTPException(403, "Simulator hanya tersedia dalam mode demo")
    return {"role": "simulator", "user": "simulator"}


def log_view(row):
    return {
        "id": row["id"],
        "kind": row["kind"],
        "title": row["title"],
        "detail": "",
        "note": "",
        "by": row["actor"],
        "role": row["role"],
        "at": row["at"].isoformat(),
        "tone": "info",
    }


def command(
    request: Request,
    idempotency_key: UUID | None = key_header,
    db=db_session,
):
    def run(actor, kind, title, body, work, *, remember=True):
        lock_workspace(db)
        run_id = scalar(db, "SELECT max(id) FROM demo_run")
        fingerprint = hashlib.sha256(
            pack([request.url.path, body]).encode()
        ).hexdigest()
        params = {"run": run_id, "actor": actor["user"], "key": idempotency_key}
        if idempotency_key and remember:
            existing = rows(
                db,
                "SELECT * FROM audit_log WHERE run_id IS NOT DISTINCT FROM :run AND actor=:actor AND request_id=:key",
                **params,
            )
            if existing:
                old = existing[0]
                if fingerprint != old["fingerprint"]:
                    raise HTTPException(409, "Kunci permintaan sudah digunakan")
                return {"result": old["result"], "log": log_view(old)}
        result = work()
        row = rows(
            db,
            """INSERT INTO audit_log(run_id,kind,title,actor,role,request_id,fingerprint,result)
            VALUES((SELECT max(id) FROM demo_run),:kind,:title,:actor,:role,:key,:fingerprint,cast(:result as jsonb)) RETURNING *""",
            kind=kind,
            title=title,
            role=actor["role"],
            fingerprint=fingerprint,
            result=pack(result) if remember and idempotency_key else None,
            actor=actor["user"],
            key=idempotency_key if remember else None,
        )[0]
        return {"result": result, "log": log_view(row)}

    return run


admin_user = Depends(admin)
demo_user = Depends(simulator)
record_command = Depends(command)
