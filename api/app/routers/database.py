import asyncio
import csv
import io
import json
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app import operations as ops
from app import workspace as w
from app.auth import hasher, issue
from app.db import DAY, execute, minute, pack, rows, scalar
from app.persistence import (
    admin,
    admin_user,
    db_session,
    demo_user,
    log_view,
    record_command,
    simulator,
    staff,
    staff_user,
)
from app.routers.fixtures import WEB_FIXTURE
from app.seed import populate

router = APIRouter()
demo = APIRouter(dependencies=[Depends(simulator)])
protected = APIRouter(dependencies=[Depends(staff)])
management = APIRouter(dependencies=[Depends(admin)])


@demo.get("/snapshot")
def snapshot():
    return WEB_FIXTURE


@protected.get("/workspace")
def workspace(db=db_session):
    return w.workspace(db)


@router.get("/kesiapan")
def readiness(db=db_session):
    return {
        "penyimpanan": "postgres",
        "siap": bool(scalar(db, "SELECT max(id) FROM demo_run")),
    }


@protected.get("/session")
def current(user=staff_user):
    return user


@protected.get("/roles")
def roles():
    return {
        "roles": ["petugas", "admin"],
        "permissions": {"petugas": ["petugas"], "admin": ["admin"]},
    }


@protected.get("/sesi/hari-ini")
def today(tanggal: date = DAY, db=db_session):
    return [w.view(db, s["id"]) for s in w.sessions(db, tanggal)]


@protected.get("/sesi/{sid}")
def detail(sid: str, db=db_session):
    return w.view(db, sid)


@router.get("/publik/jadwal")
def public_schedule(db=db_session):
    return [w.public_session(s) for s in w.sessions(db)]


@demo.get("/demo/dokter/{sid}")
def doctor_view(sid: str, db=db_session):
    s = w.session(db, sid)
    return {
        "sesi": {**w.public_session(s), "konfirmasi_dokter": s["konfirmasi_dokter"]},
        "antrean": [
            {
                k: v[k]
                for k in (
                    "nama",
                    "jenis",
                    "antrean",
                    "jam_datang",
                    "perkiraan_dipanggil",
                    "status_pesan",
                )
            }
            for v in w.visits(db, sid)
        ],
    }


def valid_booking(request: Request, kode: str, db=db_session):
    if request.app.state.settings.mode == "live" and not scalar(
        db,
        """SELECT 1 FROM kunjungan k
        JOIN sesi_praktik s ON s.id=k.sesi_id WHERE k.kode=:kode AND
        s.tanggal >= (now() AT TIME ZONE 'Asia/Jakarta')::date""",
        kode=kode,
    ):
        raise HTTPException(404, "Kunjungan tidak ditemukan")


@router.get("/kunjungan", dependencies=[Depends(valid_booking)])
def patient(kode: str, kunjungan_id: str | None = None, db=db_session):
    if kunjungan_id and kode != kunjungan_id:
        raise HTTPException(404, "Kunjungan tidak ditemukan")
    return w.patient(db, kode)


@router.get("/kunjungan/{kode}/slot", dependencies=[Depends(valid_booking)])
def slots(kode: str, db=db_session):
    w.patient(db, kode)
    return rows(
        db,
        """SELECT slot.id,tujuan.tanggal,slot.jam FROM slot JOIN sesi_praktik tujuan ON tujuan.id=slot.sesi_id
        JOIN kunjungan k ON k.kode=:kode JOIN sesi_praktik asal ON asal.id=k.sesi_id
        WHERE asal.jadwal_id=tujuan.jadwal_id AND tujuan.tanggal>asal.tanggal AND slot.dipesan_oleh IS NULL
        ORDER BY tujuan.tanggal,slot.jam LIMIT 3""",
        kode=kode,
    )


class SlotChoice(BaseModel):
    slot_id: str


@router.post("/kunjungan/{kode}/jadwal-ulang", dependencies=[Depends(valid_booking)])
def reschedule(kode: str, body: SlotChoice, run=record_command, db=db_session):
    return run(
        {"user": kode, "role": "pasien"},
        "kunjungan.dijadwal_ulang",
        "Slot pengganti dipilih",
        body.model_dump(),
        lambda: ops.reserve(db, kode, body.slot_id),
    )


class DoctorReply(BaseModel):
    tombol: Literal["sesuai_prediksi", "ubah_jam", "batal"]
    menit: Literal[0, 15, 30, 60] = 0
    prediksi_mulai: str


@demo.post("/demo/dokter/{sid}/balasan")
def doctor_reply(
    sid: str,
    body: DoctorReply,
    user=demo_user,
    run=record_command,
    db=db_session,
):
    s = w.session(db, sid)
    return run(
        user,
        "dokter.membalas",
        s["dokter"]
        + ": "
        + {
            "sesuai_prediksi": "Sesuai prediksi",
            "ubah_jam": "Ubah jam mulai",
            "batal": "Batal praktik",
        }[body.tombol],
        body.model_dump(),
        lambda: ops.doctor(db, sid, body.tombol, body.menit, body.prediksi_mulai),
    )


class PatientReply(BaseModel):
    tombol: Literal["hadir", "jadwal_ulang"]


@demo.post("/demo/pasien/{kode}/balasan")
def reply(
    kode: str,
    body: PatientReply,
    user=demo_user,
    run=record_command,
    db=db_session,
):
    return run(
        user,
        "pesan.dibalas",
        "Balasan pasien: " + body.tombol,
        body.model_dump(),
        lambda: ops.patient_reply(db, kode, body.tombol),
    )


@demo.post("/demo/reset")
def reset(user=admin_user, run=record_command, db=db_session):
    def restore():
        populate(db, reset=True)
        return {"ok": True}

    return run(user, "demo.reset", "Dataset demo dipulihkan", {}, restore)


@protected.get("/pesan")
def messages(sesi_id: str | None = None, status: str | None = None, db=db_session):
    return rows(
        db,
        """SELECT p.id,p.sesi_id,p.kode AS kode_booking,p.status AS status_pesan,p.template,p.variabel,p.balasan
        FROM pesan p JOIN sesi_praktik s ON s.id=p.sesi_id WHERE s.tanggal=:day
        AND (:sid='' OR p.sesi_id=:sid) AND (:status='' OR p.status=:status) ORDER BY p.id""",
        day=DAY,
        sid=sesi_id or "",
        status=status or "",
    )


@protected.get("/tindak-lanjut")
def followups(db=db_session):
    return rows(
        db,
        """SELECT t.kode AS kode_booking,t.alasan,t.status,k.sesi_id,k.payload AS kunjungan
           FROM tindak_lanjut t JOIN kunjungan k ON k.kode=t.kode WHERE t.jatuh_tempo<=now() ORDER BY t.kode""",
    )


@protected.post("/tindak-lanjut/{kode}/selesai")
def finish(kode: str, run=record_command, user=staff_user, db=db_session):
    def complete():
        found = rows(
            db,
            "UPDATE tindak_lanjut SET status='selesai' WHERE kode=:kode RETURNING *",
            kode=kode,
        )
        if not found:
            raise HTTPException(404, "Tindak lanjut tidak ditemukan")
        return {"kode_booking": kode, "status": "selesai"}

    return run(user, "tindak_lanjut.selesai", "Tindak lanjut selesai", {}, complete)


@protected.get("/audit")
def audit(kind: str | None = None, db=db_session):
    return [
        log_view(r)
        for r in rows(
            db,
            """SELECT * FROM audit_log WHERE (:kind='' OR split_part(kind,'.',1)=:kind OR
            (:kind='keputusan' AND kind='plan.decided') OR (:kind='rencana' AND kind IN ('plan.checked','plan.solved'))
            OR (:kind='instruksi' AND kind='instruction.acked')) ORDER BY id DESC""",
            kind=kind or "",
        )
    ]


@management.get("/audit.csv")
def audit_csv(db=db_session):
    output = io.StringIO()
    writer = csv.DictWriter(
        output,
        fieldnames=[
            "id",
            "kind",
            "title",
            "detail",
            "note",
            "by",
            "role",
            "at",
            "tone",
        ],
    )
    writer.writeheader()
    writer.writerows(audit(None, db))
    return Response("\ufeff" + output.getvalue(), media_type="text/csv")


event_cursor = Header(None)


@router.get("/events")
async def events(
    request: Request, after: int | None = None, last_event_id: int | None = event_cursor
):
    # The public stream contains invalidations only. Private projections require their own credentials.
    engine = request.app.state.engine
    cursor = last_event_id if last_event_id is not None else after
    with engine.connect() as db:
        if cursor is None:
            cursor = scalar(db, "SELECT coalesce(max(id),0) FROM audit_log")

    async def stream():
        nonlocal cursor
        yield ": koneksi aktif\nretry: 1500\n\n"
        while not await request.is_disconnected():
            with engine.connect() as db:
                events = rows(
                    db,
                    "SELECT id,kind FROM audit_log WHERE id>:id ORDER BY id LIMIT 128",
                    id=cursor,
                )
            for event in events:
                cursor = event["id"]
                yield f"id: {cursor}\nevent: {event['kind']}\ndata: {json.dumps({'id': cursor})}\n\n"
            if not events:
                await asyncio.sleep(0.75)
                yield ": heartbeat\n\n"

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@management.get("/pengaturan")
def settings(db=db_session):
    return w.config(db)


class ConfigUpdate(BaseModel):
    ambang_rentang: int = Field(ge=1, le=240)
    ambang_perubahan: int = Field(ge=1, le=120)
    batas_konfirmasi: int = Field(ge=1, le=60)


@management.put("/pengaturan")
def configure(
    body: ConfigUpdate,
    user=admin_user,
    run=record_command,
    db=db_session,
):
    def update():
        execute(
            db,
            "UPDATE pengaturan SET nilai=nilai || cast(:v as jsonb) WHERE id=1",
            v=pack({**body.model_dump(), "versi": w.config(db).get("versi", 1) + 1}),
        )
        return w.config(db)

    return run(
        user, "pengaturan.diubah", "Ambang diperbarui", body.model_dump(), update
    )


class Credentials(BaseModel):
    email: str
    password: str = Field(min_length=1, max_length=256)


class Account(Credentials):
    nama: str = Field(min_length=1, max_length=160)
    peran: Literal["admin", "petugas"]


@router.post("/auth/login")
def login(request: Request, body: Credentials, db=db_session, run=record_command):
    token = issue(request.app.state.settings, db, body.email, body.password)
    return run(
        {"user": body.email, "role": "pengguna"},
        "auth.login",
        "Pengguna masuk",
        {},
        lambda: {"access_token": token, "token_type": "bearer"},
        remember=False,
    )


@management.post("/pengguna")
def account(body: Account, user=admin_user, run=record_command, db=db_session):
    def add():
        new = rows(
            db,
            """INSERT INTO pengguna(email,nama,peran,hash_password) VALUES(:email,:nama,:peran,:hash)
            ON CONFLICT DO NOTHING RETURNING email,nama,peran""",
            email=body.email,
            nama=body.nama,
            peran=body.peran,
            hash=hasher.hash(body.password),
        )
        if not new:
            raise HTTPException(409, "Email sudah terdaftar")
        return new[0]

    return run(
        user,
        "pengguna.dibuat",
        "Akun dibuat",
        body.model_dump(exclude={"password"}),
        add,
    )


class MessageReply(BaseModel):
    tombol: Literal["hadir", "jadwal_ulang", "sesuai_prediksi", "ubah_jam", "batal"]
    menit: Literal[0, 15, 30, 60] = 0


@demo.post("/pesan/{mid}/balasan")
def message_reply(
    mid: int,
    body: MessageReply,
    user=demo_user,
    db=db_session,
    run=record_command,
):
    def apply():
        found = rows(
            db, "SELECT * FROM pesan WHERE id=:id AND tersedia_pada<=now()", id=mid
        )
        if not found:
            raise HTTPException(404, "Pesan belum tersedia")
        msg = found[0]
        if msg["balasan"] or msg["status"] == "gagal":
            raise HTTPException(409, "Pesan sudah ditangani")
        if msg["kode"] and body.tombol in ("hadir", "jadwal_ulang"):
            ops.patient_reply(db, msg["kode"], body.tombol, mid)
        elif not msg["kode"] and body.tombol in (
            "batal",
            "sesuai_prediksi",
            "ubah_jam",
        ):
            expected = (
                msg["variabel"].get("median")
                or w.session(db, msg["sesi_id"])["prediksi_mulai"]
            )
            ops.doctor(db, msg["sesi_id"], body.tombol, body.menit, expected)
        else:
            raise HTTPException(422, "Tombol tidak sesuai penerima")
        return rows(
            db,
            "UPDATE pesan SET status='dibalas',balasan=:button WHERE id=:id RETURNING id,status AS status_pesan,balasan",
            id=mid,
            button=body.tombol,
        )[0]

    return run(
        user, "pesan.dibalas", "Balasan simulator dicatat", body.model_dump(), apply
    )


class Receipt(BaseModel):
    status_pesan: Literal["terkirim", "dibaca", "gagal"]


@demo.put("/pesan/{mid}/status")
def receipt(
    mid: int,
    body: Receipt,
    user=demo_user,
    db=db_session,
    run=record_command,
):
    def receive():
        current = rows(
            db,
            "SELECT kode,status FROM pesan WHERE id=:id AND tersedia_pada<=now()",
            id=mid,
        )
        if not current:
            raise HTTPException(404, "Pesan belum tersedia")
        item = current[0]
        allowed = {"antre": ["terkirim", "gagal"], "terkirim": ["dibaca", "gagal"]}
        if body.status_pesan not in allowed.get(item["status"], []):
            raise HTTPException(409, "Transisi status tidak sesuai")
        if item["kode"] and body.status_pesan == "gagal":
            ops.follow_up(db, item["kode"], "gagal_kirim")
        return rows(
            db,
            "UPDATE pesan SET status=:s WHERE id=:id RETURNING id,status AS status_pesan",
            s=body.status_pesan,
            id=mid,
        )[0]

    return run(
        user,
        "pesan." + body.status_pesan,
        "Status pesan diperbarui",
        body.model_dump(),
        receive,
    )


@protected.get("/pasien")
def patients(q: str = "", db=db_session):
    return [
        r["payload"] | {"sesi_id": r["sesi_id"]}
        for r in rows(
            db,
            """SELECT k.payload,k.sesi_id FROM kunjungan k
        JOIN sesi_praktik s ON s.id=k.sesi_id WHERE s.tanggal=:day AND
        (strpos(lower(k.payload->>'nama'),lower(:q))>0 OR strpos(lower(k.kode),lower(:q))>0)
        ORDER BY s.id,k.antrean""",
            day=DAY,
            q=q,
        )
    ]


@management.get("/laporan")
def report(db=db_session):
    return rows(
        db,
        """SELECT s.tanggal,count(*) AS kunjungan, count(*) FILTER(WHERE h.hadir) AS hadir,
        round(avg(h.waktu_tunggu),1) AS rerata_menit,round(avg(h.waktu_tunggu_awal),1) AS rerata_awal,
        round(100.0*count(*) FILTER(WHERE h.waktu_tunggu>60)/nullif(count(h.waktu_tunggu),0),1) AS persen_lebih_60
        FROM sesi_praktik s JOIN kunjungan k ON k.sesi_id=s.id JOIN hasil_kunjungan h ON h.kode=k.kode
        WHERE s.tanggal<:day GROUP BY s.tanggal ORDER BY s.tanggal DESC""",
        day=DAY,
    )


@management.get("/laporan/ringkasan")
def report_summary(
    tanggal_awal: date | None = None,
    tanggal_akhir: date | None = None,
    poli: str | None = None,
    db=db_session,
):
    if tanggal_awal and tanggal_akhir and tanggal_awal > tanggal_akhir:
        raise HTTPException(422, "Tanggal akhir harus sama atau setelah tanggal awal.")
    catalog = rows(db, """
        SELECT min(s.tanggal) AS awal, max(s.tanggal) AS akhir,
               array_agg(DISTINCT s.payload->>'poli' ORDER BY s.payload->>'poli') AS poli
        FROM sesi_praktik s WHERE s.tanggal < :day
        """, day=DAY)[0]
    start, end = tanggal_awal or catalog["awal"], tanggal_akhir or catalog["akhir"]
    groups = rows(db, """
        SELECT s.tanggal, count(*) AS terukur,
               round(avg(h.waktu_tunggu_awal),1)::float AS sebelum,
               round(avg(h.waktu_tunggu),1)::float AS sesudah,
               round(avg(h.waktu_tunggu - h.waktu_tunggu_awal),1)::float AS selisih,
               count(*) FILTER (WHERE h.waktu_tunggu > 60) AS lebih_60
        FROM sesi_praktik s JOIN kunjungan k ON k.sesi_id=s.id
        JOIN hasil_kunjungan h ON h.kode=k.kode
        WHERE s.tanggal < :day AND s.tanggal BETWEEN :start AND :end
          AND (cast(:poli AS text) IS NULL OR s.payload->>'poli' = :poli)
          AND h.waktu_tunggu IS NOT NULL AND h.waktu_tunggu_awal IS NOT NULL
        GROUP BY GROUPING SETS ((s.tanggal), ()) ORDER BY s.tanggal DESC NULLS FIRST
        """, start=start, end=end, day=DAY, poli=poli)
    total = groups[0]
    del total["tanggal"]
    return {"periode": {"tanggal_awal": start, "tanggal_akhir": end, "poli": poli},
            "tersedia": catalog, "ringkasan": total, "harian": groups[1:]}


class ManualDecision(BaseModel):
    prediksi_mulai: str = Field(pattern=r"^(?:[01]\d|2[0-3])\.[0-5]\d$")
    jam_baru: str = Field(pattern=r"^(?:[01]\d|2[0-3])\.[0-5]\d$")
    batal: bool = False


@protected.post("/sesi/{sid}/keputusan")
def manual(
    sid: str,
    body: ManualDecision,
    user=staff_user,
    run=record_command,
    db=db_session,
):
    delta = minute(body.jam_baru) - minute(body.prediksi_mulai)
    if abs(delta) > 240:
        raise HTTPException(422, "Periksa kembali jam mulai")
    return run(
        user,
        "dokter.membalas",
        "Keputusan petugas untuk sesi " + sid,
        body.model_dump(),
        lambda: ops.doctor(
            db,
            sid,
            "batal" if body.batal else "ubah_jam" if delta else "sesuai_prediksi",
            delta,
            body.prediksi_mulai,
            manual=True,
        ),
    )


@management.get("/pengguna")
def accounts(db=db_session):
    return rows(db, "SELECT email,nama,peran,aktif FROM pengguna ORDER BY nama")


class EditAccount(BaseModel):
    nama: str = Field(min_length=1, max_length=160)
    peran: Literal["admin", "petugas"]
    aktif: bool


@management.put("/pengguna/{email}")
def edit_account(
    email: str, body: EditAccount, user=admin_user, run=record_command, db=db_session
):
    def update():
        if email == user["user"] and (not body.aktif or body.peran != "admin"):
            raise HTTPException(
                409, "Akun admin yang sedang digunakan harus tetap aktif"
            )
        updated = rows(
            db,
            "UPDATE pengguna SET nama=:nama,peran=:peran,aktif=:aktif WHERE email=:email RETURNING email,nama,peran,aktif",
            email=email,
            **body.model_dump(),
        )
        if not updated:
            raise HTTPException(404, "Pengguna tidak ditemukan")
        return updated[0]

    return run(user, "pengguna.diubah", "Akun diperbarui", body.model_dump(), update)
