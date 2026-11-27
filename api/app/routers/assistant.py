from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app import operations as ops
from app import workspace as w
from app.db import execute, pack, rows, scalar
from app.persistence import (
    db_session,
    record_command,
    staff,
    staff_user,
)

router = APIRouter(prefix="/asisten", dependencies=[Depends(staff)])


class Proposal(BaseModel):
    jenis: Literal["kirim_ulang", "jadwal_ulang"]
    kode: list[str] = Field(min_length=1, max_length=5)
    slot_id: str | None = None


@router.post("/usulan")
def propose(body: Proposal, user=staff_user, run=record_command, db=db_session):
    def prepare():
        if len(set(body.kode)) != len(body.kode) or (
            body.jenis == "jadwal_ulang" and (len(body.kode) != 1 or not body.slot_id)
        ):
            raise HTTPException(422, "Periksa penerima dan slot pengganti")
        before = [w.patient(db, code) for code in body.kode]
        data = {"sebelum": before, "slot_id": body.slot_id, "kode": body.kode}
        return rows(
            db,
            """INSERT INTO usulan_aksi(pemilik,jenis,data,kedaluwarsa,status)
            VALUES (:user,:jenis,cast(:v as jsonb),now()+interval '10 minutes','menunggu')
            RETURNING id,jenis,status,kedaluwarsa::text""",
            user=user["user"],
            jenis=body.jenis,
            v=pack(data),
        )[0] | {"kode": body.kode, "slot_id": body.slot_id}

    return run(
        user,
        "usulan.dibuat",
        "Usulan memerlukan konfirmasi",
        body.model_dump(),
        prepare,
    )


@router.post("/usulan/{pid}/konfirmasi")
def confirm(pid: int, user=staff_user, run=record_command, db=db_session):
    def apply():
        found = rows(
            db,
            "SELECT * FROM usulan_aksi WHERE id=:id AND pemilik=:u AND status='menunggu' AND kedaluwarsa>now()",
            id=pid,
            u=user["user"],
        )
        if not found:
            raise HTTPException(409, "Usulan telah berubah atau kedaluwarsa")
        proposal = found[0]
        data = proposal["data"]
        if data["sebelum"] != [w.patient(db, code) for code in data["kode"]]:
            raise HTTPException(409, "Data kunjungan telah berubah")
        for item in data["sebelum"]:
            visit = item["kunjungan"]
            if proposal["jenis"] == "jadwal_ulang":
                ops.reserve(db, visit["kode_booking"], data["slot_id"])
            else:
                ops.enqueue(
                    db,
                    item["sesi"]["id"],
                    None,
                    visit,
                    "kirim_ulang",
                    w.config(db)["jeda_batal"],
                )
            msg = scalar(
                db,
                "SELECT max(id) FROM pesan WHERE kode=:code",
                code=visit["kode_booking"],
            )
            data.setdefault("pesan", []).append(msg)
        execute(
            db,
            "UPDATE usulan_aksi SET data=cast(:v as jsonb),status='dijalankan' WHERE id=:id",
            v=pack(data),
            id=pid,
        )
        return {"id": pid, "status": "dijalankan"}

    return run(user, "usulan.dikonfirmasi", "Usulan dijalankan", {}, apply)


@router.post("/usulan/{pid}/batal")
def undo(pid: int, user=staff_user, run=record_command, db=db_session):
    def cancel():
        found = rows(
            db,
            "SELECT * FROM usulan_aksi WHERE id=:id AND pemilik=:u AND status='dijalankan'",
            id=pid,
            u=user["user"],
        )
        if not found:
            raise HTTPException(409, "Usulan tidak dapat dibatalkan")
        data = found[0]["data"]
        for mid in data["pesan"]:
            if not scalar(
                db,
                "DELETE FROM pesan WHERE id=:id AND tersedia_pada>now() AND status='antre' RETURNING id",
                id=mid,
            ):
                raise HTTPException(409, "Jeda batal telah berakhir")
        if found[0]["jenis"] == "jadwal_ulang":
            v = data["sebelum"][0]["kunjungan"]
            current = w.patient(db, v["kode_booking"])["kunjungan"]
            if current.get("slot_pengganti") != data["slot_id"]:
                raise HTTPException(409, "Kunjungan telah berubah")
            execute(
                db,
                "UPDATE slot SET dipesan_oleh=NULL WHERE id=:id AND dipesan_oleh=:code",
                id=data["slot_id"],
                code=v["kode_booking"],
            )
            ops.move_visit(db, v, data["sebelum"][0]["sesi"]["id"])
            if v["status_pesan"] in ("terkirim", "jadwal_ulang"):
                ops.follow_up(
                    db,
                    v["kode_booking"],
                    "belum_dibaca"
                    if v["status_pesan"] == "terkirim"
                    else "jadwal_ulang",
                )
        execute(db, "UPDATE usulan_aksi SET status='dibatalkan' WHERE id=:id", id=pid)
        return {"id": pid, "status": "dibatalkan"}

    return run(user, "usulan.dibatalkan", "Usulan dibatalkan", {}, cancel)


@router.get("/cari")
def search(q: str, db=db_session):
    return rows(
        db,
        """SELECT k.kode AS kode_booking,k.payload->>'nama' AS nama,k.antrean,s.payload->>'dokter' AS dokter
       FROM kunjungan k JOIN sesi_praktik s ON s.id=k.sesi_id WHERE s.tanggal='2026-11-09'
       AND strpos(lower((k.payload->>'nama') || ' ' || k.kode),lower(:q))>0 ORDER BY k.kode LIMIT 5""",
        q=q,
    )


@router.get("/sesi/{sid}/rekap")
def recap(sid: str, db=db_session):
    s = w.session(db, sid)
    return {
        "dokter": s["dokter"],
        "prediksi_mulai": s["prediksi_mulai"],
        "pasien": s["pasien"],
        "status": rows(
            db,
            "SELECT payload->>'status_pesan' AS status_pesan,count(*) AS jumlah FROM kunjungan WHERE sesi_id=:sid GROUP BY 1 ORDER BY 1",
            sid=sid,
        ),
    }
