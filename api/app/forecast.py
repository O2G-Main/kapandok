"""Shared prediction path for incoming signals and the five-minute demo clock."""

from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, Field

from app import operations as ops
from app import workspace as w
from app.db import DAY, clock, execute, minute, pack, rows, scalar

TIME = r"^(?:[01]\d|2[0-3])\.[0-5]\d$"


class Signal(BaseModel):
    sesi_id: str
    jam_resmi: str = Field(pattern=TIME)
    penyebab: Literal["normal", "operasi", "visite", "darurat"]
    beban_tersisa_menit: float = Field(ge=0, le=720)
    kebiasaan_telat: float = Field(ge=0, le=240)


def confirmation_needed(width, has_signal, remaining, settings):
    return width > settings["ambang_rentang"] or (
        not has_signal and remaining <= settings["batas_sinyal"]
    )


def latest_signal(db, sid):
    return scalar(
        db,
        """SELECT nilai FROM sinyal WHERE sesi_id=:sid AND nilai ? 'beban_tersisa_menit'
                         ORDER BY id DESC LIMIT 1""",
        sid=sid,
    )


def forecast(db, body, *, operational=True, remaining=0, record_signal=True):
    from ml.model1 import VERSION, predict

    session = w.session(db, body.sesi_id)
    if session["status"] in ("batal", "selesai", "berjalan"):
        raise HTTPException(409, "Sesi sudah ditutup untuk prediksi")
    inputs = body.model_dump()
    model_inputs = {**inputs, "sinyal_operasional": operational}
    same_signal = inputs == latest_signal(db, body.sesi_id) if record_signal else False
    if same_signal:
        previous = rows(
            db,
            """SELECT id,hasil FROM prediksi WHERE sesi_id=:sid AND
                          model_versi=:version AND masukan=cast(:v AS jsonb)""",
            sid=body.sesi_id,
            version=VERSION,
            v=pack(model_inputs),
        )
        if previous:
            return {**previous[0]["hasil"], "id": previous[0]["id"]}, False
    if record_signal and not same_signal:
        execute(
            db,
            "INSERT INTO sinyal(sesi_id,jenis,nilai) VALUES(:sid,:jenis,cast(:v as jsonb))",
            sid=body.sesi_id,
            jenis=body.penyebab,
            v=pack(inputs),
        )
    median, low, high = predict(
        body.penyebab, body.kebiasaan_telat, body.beban_tersisa_menit
    )
    times = [clock(minute(body.jam_resmi) + offset) for offset in (median, low, high)]
    result = dict(zip(("median", "lo90", "hi90"), times, strict=True))
    result.update(
        alasan="Sinyal " + body.penyebab
        if operational
        else "Riwayat jam mulai sintesis",
        model_versi=VERSION,
    )
    prediction_id = ops.store_prediction(
        db, body.sesi_id, VERSION, model_inputs, result
    )
    needs_confirmation = confirmation_needed(
        high - low, operational, remaining, w.config(db)
    )
    updated = {
        **session,
        "prediksi_mulai": times[0],
        "rentang": times[1] + "-" + times[2],
        "alasan": result["alasan"],
    }
    request_confirmation = needs_confirmation and (
        session["status"] != "menunggu_konfirmasi"
        or updated["prediksi_mulai"] != session["prediksi_mulai"]
    )
    if request_confirmation:
        updated.update(
            status="menunggu_konfirmasi", konfirmasi_dokter="Menunggu konfirmasi"
        )
        execute(
            db,
            """INSERT INTO pesan(sesi_id,prediksi_id,template,status,variabel)
                       VALUES(:sid,:pid,'konfirmasi_dokter','antre',cast(:v as jsonb))""",
            sid=body.sesi_id,
            pid=prediction_id,
            v=pack(result),
        )
    if updated != session:
        execute(
            db,
            """UPDATE sesi_praktik SET payload=cast(:v as jsonb),versi=versi+1,
                       konfirmasi_diminta=CASE WHEN :requested THEN now() ELSE konfirmasi_diminta END
                       WHERE id=:sid""",
            v=pack(updated),
            requested=request_confirmation,
            sid=body.sesi_id,
        )
    return {**result, "id": prediction_id}, updated != session


def scheduled_forecasts(db, run, elapsed, snapshot_minute):
    period = int(elapsed) // 5
    claimed = scalar(
        db,
        """UPDATE demo_run SET periode_prediksi=:period
        WHERE id=:run AND periode_prediksi < :period RETURNING id""",
        run=run,
        period=period,
    )
    if not claimed:
        return
    for session in w.sessions(db):
        remaining = minute(session["jadwal"][:5]) - snapshot_minute - int(elapsed)
        if not 0 <= remaining <= 120 or session["status"] not in (
            "terjadwal",
            "tepat_waktu",
        ):
            continue
        inputs = latest_signal(db, session["id"])
        if inputs is None:
            history = rows(
                db,
                """SELECT payload FROM sesi_praktik WHERE jadwal_id=(
                        SELECT jadwal_id FROM sesi_praktik WHERE id=:sid) AND tanggal<:day""",
                sid=session["id"],
                day=DAY,
            )
            delays = [
                minute(row["payload"]["prediksi_mulai"])
                - minute(row["payload"]["jadwal"][:5])
                for row in history
            ]
            signal = Signal(
                sesi_id=session["id"],
                jam_resmi=session["jadwal"][:5],
                penyebab="normal",
                beban_tersisa_menit=0,
                kebiasaan_telat=max(0, sum(delays) / max(1, len(delays))),
            )
        else:
            signal = Signal.model_validate(inputs)
        _, changed = forecast(
            db,
            signal,
            operational=inputs is not None,
            remaining=remaining,
            record_signal=False,
        )
        if changed:
            execute(
                db,
                """INSERT INTO audit_log(run_id,kind,title,role,actor)
                   VALUES(:run,'prediksi.dihitung',:title,'sistem','model')""",
                run=run,
                title="Prediksi diperbarui untuk " + session["dokter"],
            )
