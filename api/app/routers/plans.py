import re
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app import operations as ops
from app import workspace as w
from app.db import clock, execute, minute, pack, rows, scalar
from app.persistence import (
    db_session,
    record_command,
    staff,
    staff_user,
)

router = APIRouter(dependencies=[Depends(staff)])
TIME = r"^(?:[01]\d|2[0-3])\.[0-5]\d$"


class Signal(BaseModel):
    sesi_id: str
    jam_resmi: str = Field(pattern=TIME)
    penyebab: Literal["normal", "operasi", "visite", "darurat"]
    beban_tersisa_menit: float = Field(ge=0, le=720)
    kebiasaan_telat: float = Field(ge=0, le=240)


@router.post("/predict/start")
def prediction(body: Signal, user=staff_user, run=record_command, db=db_session):
    def calculate():
        from ml.model1 import VERSION, predict

        s = w.session(db, body.sesi_id)
        if s["status"] == "batal":
            raise HTTPException(409, "Praktik dibatalkan")
        offsets = predict(body.penyebab, body.kebiasaan_telat, body.beban_tersisa_menit)
        median, lo, hi = [clock(minute(body.jam_resmi) + d) for d in offsets]
        inputs = body.model_dump()
        existing = scalar(
            db,
            "SELECT id FROM prediksi WHERE sesi_id=:sid AND model_versi=:version AND masukan=cast(:v as jsonb)",
            sid=s["id"],
            version=VERSION,
            v=pack(inputs),
        )
        result = {
            "median": median,
            "lo90": lo,
            "hi90": hi,
            "alasan": "Sinyal " + body.penyebab,
            "model_versi": VERSION,
        }
        pid = ops.store_prediction(db, s["id"], VERSION, inputs, result)
        if not existing:
            s.update(
                prediksi_mulai=median, rentang=lo + "-" + hi, alasan=result["alasan"]
            )
            if confirmation_needed(offsets[2] - offsets[1], True, 0, w.config(db)):
                s.update(
                    status="menunggu_konfirmasi",
                    konfirmasi_dokter="Menunggu konfirmasi",
                )
                execute(
                    db,
                    "INSERT INTO pesan(sesi_id,prediksi_id,template,status,variabel) VALUES(:sid,:pid,'konfirmasi_dokter','antre',cast(:v as jsonb))",
                    sid=s["id"],
                    pid=pid,
                    v=pack(result),
                )
            execute(
                db,
                "INSERT INTO sinyal(sesi_id,jenis,nilai) VALUES (:sid,:jenis,cast(:v as jsonb))",
                sid=s["id"],
                jenis=body.penyebab,
                v=pack(inputs),
            )
            execute(
                db,
                "UPDATE sesi_praktik SET versi=versi+1,payload=cast(:v as jsonb) WHERE id=:sid",
                sid=s["id"],
                v=pack(s),
            )
        return {**result, "id": pid}

    return run(
        user,
        "prediksi.dihitung",
        "Prediksi jam mulai dihitung",
        body.model_dump(),
        calculate,
    )


class Start(BaseModel):
    median: str = Field(pattern=TIME)
    residual_sampel: list[float] = Field(min_length=1, max_length=5000)


class Queued(BaseModel):
    no: int = Field(gt=0)
    jenis: Literal["baru", "kontrol"]
    slot_awal: str = Field(pattern=TIME)


class Optimization(BaseModel):
    sesi_id: str
    mulai: Start
    pasien: list[Queued] = Field(min_length=1, max_length=200)
    bobot_menganggur: float = Field(ge=0, le=10)


def solve_arrivals(visits, start, residuals, weight):
    from ml.model3 import optimize

    result = optimize(
        minute(start),
        residuals,
        [minute(v["slot_awal"]) for v in visits],
        [v["jenis"] for v in visits],
        weight,
    )
    return [
        {
            **v,
            "jam_datang": clock(a),
            "perkiraan_dipanggil": clock(c),
            "saran_berangkat": clock(
                a - (minute(v["jam_datang"]) - minute(v["saran_berangkat"]))
            ),
        }
        for v, (a, c) in zip(visits, result, strict=True)
    ]


@router.post("/optimize/arrivals")
def arrivals(
    body: Optimization,
    user=staff_user,
    run=record_command,
    db=db_session,
):
    def solve():
        before = w.visits(db, body.sesi_id)
        if [(v["antrean"], v["jenis"], v["slot_awal"]) for v in before] != [
            (p.no, p.jenis, p.slot_awal) for p in body.pasien
        ]:
            raise HTTPException(409, "Antrean berbeda dari sesi")
        return solve_arrivals(
            before, body.mulai.median, body.mulai.residual_sampel, body.bobot_menganggur
        )

    return run(
        user, "antrean.dihitung", "Jam datang dihitung", body.model_dump(), solve
    )


def plan_view(db, sid):
    s = w.session(db, sid)
    latest = scalar(
        db,
        "SELECT hasil FROM rencana_sesi WHERE sesi_id=:sid ORDER BY id DESC LIMIT 1",
        sid=sid,
    )
    queue = w.visits(db, sid)
    return latest or {
        "id": sid,
        "label": s["dokter"],
        "before": queue,
        "after": queue,
        "constraints": [],
        "reasons": [],
    }


@router.get("/plans/{sid}")
def plan(sid: str, db=db_session):
    return plan_view(db, sid)


def confirmation_needed(width, has_signal, remaining, settings):
    return width > settings["ambang_rentang"] or (
        not has_signal and remaining <= settings["batas_sinyal"]
    )


@router.post("/plans/{sid}/check")
def check(sid: str, user=staff_user, run=record_command, db=db_session):
    def evaluate():
        s = w.session(db, sid)
        limits = re.findall(TIME.strip("^$"), s["rentang"])
        width = minute(limits[1]) - minute(limits[0]) if len(limits) == 2 else 0
        has = (
            scalar(
                db,
                "SELECT count(*) FROM sinyal WHERE sesi_id=:sid AND jenis<>'riwayat'",
                sid=sid,
            )
            > 0
        )
        needed = confirmation_needed(
            width, has, minute(s["jadwal"][:5]) - minute("08.50"), w.config(db)
        )
        return {
            "violations": {"before": int(needed), "after": 0},
            "holding_left": 0,
            "texts": ["Perlu konfirmasi dokter"] if needed else [],
        }

    return run(user, "plan.checked", "Jadwal diperiksa", {}, evaluate)


@router.post("/plans/{sid}/solve")
def solve(sid: str, user=staff_user, run=record_command, db=db_session):
    def calculate():
        s = w.session(db, sid)
        if s["status"] == "batal":
            raise HTTPException(409, "Praktik dibatalkan")
        version = scalar(db, "SELECT versi FROM sesi_praktik WHERE id=:sid", sid=sid)
        old = scalar(
            db,
            "SELECT hasil FROM rencana_sesi WHERE sesi_id=:sid AND versi=:v",
            sid=sid,
            v=version,
        )
        if old:
            return old
        before = w.visits(db, sid)
        from ml.model1 import fit_model1

        after = solve_arrivals(
            before,
            s["prediksi_mulai"],
            fit_model1()[2],
            w.config(db)["bobot_menganggur"],
        )
        result = {
            "id": sid,
            "label": s["dokter"],
            "before": before,
            "after": after,
            "constraints": ["slot_awal"],
            "reasons": ["SAA 300 skenario"],
        }
        pid = ops.store_prediction(
            db, sid, "saa-v1", {"versi": version}, {"median": s["prediksi_mulai"]}
        )
        execute(
            db,
            "INSERT INTO rencana_sesi(sesi_id,versi,prediksi_id,hasil) VALUES (:sid,:v,:pid,cast(:result as jsonb))",
            sid=sid,
            v=version,
            pid=pid,
            result=pack(result),
        )
        return result

    return run(user, "plan.solved", "Usulan jam datang dihitung", {}, calculate)


class Decision(BaseModel):
    status: Literal["approved", "rejected"]
    note: str = Field(default="", max_length=1000)


@router.post("/plans/{sid}/decision")
def decide(
    sid: str,
    body: Decision,
    user=staff_user,
    run=record_command,
    db=db_session,
):
    def apply():
        if body.status == "rejected" and not body.note.strip():
            raise HTTPException(422, "Catatan wajib untuk penolakan")
        plans = rows(
            db,
            "SELECT r.* FROM rencana_sesi r JOIN sesi_praktik s ON s.id=r.sesi_id AND s.versi=r.versi WHERE s.id=:sid",
            sid=sid,
        )
        if not plans:
            raise HTTPException(409, "Hitung rencana untuk sesi terbaru dahulu")
        p = plans[0]
        result = rows(
            db,
            "INSERT INTO keputusan_rencana VALUES (:pid,:status,:note) ON CONFLICT DO NOTHING RETURNING *",
            pid=p["id"],
            **body.model_dump(),
        )
        if not result:
            raise HTTPException(409, "Keputusan sudah ada")
        if body.status == "approved":
            threshold = w.config(db)["ambang_perubahan"]
            for old, new in zip(p["hasil"]["before"], p["hasil"]["after"], strict=True):
                visit = w.patient(db, new["kode_booking"])["kunjungan"]
                for key in ("jam_datang", "saran_berangkat", "perkiraan_dipanggil"):
                    visit[key] = new[key]
                ops.save_visit(db, visit)
                if (
                    abs(minute(old["jam_datang"]) - minute(new["jam_datang"]))
                    >= threshold
                ):
                    ops.enqueue(db, sid, p["prediksi_id"], visit, "jam_datang")
                    execute(
                        db,
                        "INSERT INTO instruksi(plan_id,kode,peran,teks) VALUES (:pid,:kode,'petugas',:teks)",
                        pid=p["id"],
                        kode=visit["kode_booking"],
                        teks="Jam datang " + visit["jam_datang"],
                    )
        return result[0]

    return run(
        user, "plan.decided", "Keputusan rencana dicatat", body.model_dump(), apply
    )


@router.get("/decisions")
def decisions(db=db_session):
    return rows(db, "SELECT * FROM keputusan_rencana ORDER BY plan_id DESC")


@router.get("/plans/{sid}/instructions")
def instructions(sid: str, db=db_session):
    return rows(
        db,
        "SELECT i.* FROM instruksi i JOIN rencana_sesi r ON r.id=i.plan_id WHERE r.sesi_id=:sid ORDER BY i.id",
        sid=sid,
    )


@router.post("/instructions/{iid}/ack")
def ack(iid: int, user=staff_user, run=record_command, db=db_session):
    def confirm():
        ins = rows(db, "SELECT * FROM instruksi WHERE id=:id", id=iid)
        if not ins:
            raise HTTPException(404, "Instruksi tidak ditemukan")
        if ins[0]["peran"] != user["role"]:
            raise HTTPException(403, "Instruksi milik petugas")
        result = rows(
            db,
            "UPDATE instruksi SET acked_at=now() WHERE id=:id AND acked_at IS NULL RETURNING id,teks,acked_at::text",
            id=iid,
        )
        if not result:
            raise HTTPException(409, "Instruksi sudah dikonfirmasi")
        return result[0]

    return run(user, "instruction.acked", "Instruksi dikonfirmasi", {}, confirm)
