"""Local simulator delivery, one reminder and subsequent staff escalation."""

import asyncio
import logging
import re

from app.db import execute, lock_workspace, minute, pack, rows, scalar
from app.forecast import scheduled_forecasts
from app.routers.fixtures import WEB_FIXTURE
from app.workspace import config


def tick(engine):
    with engine.begin() as db:
        lock_workspace(db)
        run = scalar(db, "SELECT max(id) FROM demo_run")
        if not run:
            return
        settings = config(db)
        deliveries = rows(
            db,
            """UPDATE pesan SET status='terkirim' WHERE status='antre' AND tersedia_pada<=now()
            RETURNING id""",
        )
        if deliveries:
            execute(
                db,
                """INSERT INTO audit_log(run_id,kind,title,role,actor) VALUES
                (:run,'pesan.terkirim',:title,'sistem','outbox')""",
                run=run,
                title=f"{len(deliveries)} pesan tersedia di simulator",
            )
        # Use the snapshot clock as time zero on every fresh run.
        elapsed = scalar(
            db,
            "SELECT extract(epoch FROM now()-started_at)/60 FROM demo_run WHERE id=:run",
            run=run,
        )
        scheduled_forecasts(db, run, elapsed, minute(WEB_FIXTURE["snapshot"]))
        for row in rows(
            db,
            "SELECT id,payload,extract(epoch FROM now()-konfirmasi_diminta)/60 AS wait_minutes FROM sesi_praktik WHERE tanggal='2026-11-09' AND payload->>'status'='menunggu_konfirmasi'",
        ):
            s = row["payload"]
            start = next(
                (
                    x
                    for x in ("Pengingat konfirmasi", "Menunggu")
                    if s["konfirmasi_dokter"].startswith(x)
                ),
                None,
            )
            if not start:
                continue
            step = 1 if start == "Menunggu" else 2

            original = next(x for x in WEB_FIXTURE["sesi"] if x["id"] == s["id"])
            sent = re.search(r"\d{2}\.\d{2}", original["konfirmasi_dokter"])
            offset = minute(WEB_FIXTURE["snapshot"]) - minute(sent[0]) if sent else 0
            wait_minutes = (
                row["wait_minutes"]
                if row["wait_minutes"] is not None
                else elapsed + offset
            )
            if wait_minutes < step * settings["batas_konfirmasi"]:
                continue
            label = "Pengingat konfirmasi" if step == 1 else "Belum dikonfirmasi"
            s["konfirmasi_dokter"] = label
            execute(
                db,
                "UPDATE sesi_praktik SET payload=cast(:v as jsonb) WHERE id=:sid",
                v=pack(s),
                sid=s["id"],
            )
            if step == 1:
                execute(
                    db,
                    "INSERT INTO pesan(sesi_id,template,status,variabel) VALUES (:sid,'pengingat_dokter','antre','{}')",
                    sid=s["id"],
                )
            execute(
                db,
                "INSERT INTO audit_log(run_id,kind,title,role,actor) VALUES (:run,'snapshot.updated',:title,'sistem','pengingat')",
                run=run,
                title=label,
            )


def start_worker(engine):
    async def loop():
        while True:
            await asyncio.sleep(2)
            try:
                await asyncio.to_thread(tick, engine)
            except Exception:
                logging.getLogger(__name__).exception("Pemrosesan outbox gagal")

    return asyncio.create_task(loop())
