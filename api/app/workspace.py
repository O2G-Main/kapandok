"""Read models shared by the HTTP API and its demo clients."""

from collections import Counter
from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import HTTPException

from app.db import DAY, rows, scalar
from app.routers.fixtures import WEB_FIXTURE

ZONE = ZoneInfo("Asia/Jakarta")
ORDER = {s["id"]: i for i, s in enumerate(WEB_FIXTURE["sesi"])}


def sessions(db, day=DAY):
    values = [
        r["payload"]
        for r in rows(
            db,
            "SELECT payload FROM sesi_praktik WHERE tanggal=:day ORDER BY id",
            day=day,
        )
    ]
    return sorted(values, key=lambda s: ORDER.get(s["id"], 99))


def session(db, sid):
    data = scalar(db, "SELECT payload FROM sesi_praktik WHERE id=:sid", sid=sid)
    if not data:
        raise HTTPException(404, "Sesi tidak ditemukan")
    return data


def visits(db, sid):
    return [
        r["payload"]
        for r in rows(
            db,
            "SELECT payload FROM kunjungan WHERE sesi_id=:sid ORDER BY antrean",
            sid=sid,
        )
    ]


def public_session(s):
    return {
        k: s[k]
        for k in (
            "id",
            "dokter",
            "poli",
            "jadwal",
            "prediksi_mulai",
            "rentang",
            "konfirmasi_dokter",
            "status",
            "pasien",
        )
    }


def patient(db, code):
    found = rows(
        db, "SELECT sesi_id,payload FROM kunjungan WHERE kode=:code", code=code
    )
    if not found:
        raise HTTPException(404, "Kunjungan tidak ditemukan")
    return {
        "sesi": public_session(session(db, found[0]["sesi_id"])),
        "kunjungan": found[0]["payload"],
    }


def view(db, sid):
    return {
        "sesi": session(db, sid),
        "antrean": visits(db, sid),
        "prediksi": scalar(
            db,
            "SELECT hasil FROM prediksi WHERE sesi_id=:sid ORDER BY id DESC LIMIT 1",
            sid=sid,
        ),
        "pesan": rows(
            db,
            "SELECT id,kode AS kode_booking,status AS status_pesan,template FROM pesan WHERE sesi_id=:sid ORDER BY id",
            sid=sid,
        ),
    }


def config(db):
    return scalar(db, "SELECT nilai FROM pengaturan WHERE id=1")


def workspace(db):
    visits_rina = visits(db, "s-pd-rina")
    counts = Counter(v["status_pesan"] for v in visits_rina)
    audit = rows(
        db,
        """SELECT title,at FROM audit_log WHERE run_id=(SELECT max(id) FROM demo_run)
        AND kind <> 'demo.reset' ORDER BY id DESC LIMIT 100""",
    )
    log = [
        {"title": r["title"], "time": r["at"].astimezone(ZONE).strftime("%H.%M")}
        for r in audit
    ]
    fixture = WEB_FIXTURE
    return {
        "data": {
            **fixture,
            "sesi": sessions(db),
            "antrean_rina": visits_rina,
            "administrasi": {
                **fixture["administrasi"],
                "pengaturan": config(db),
                "timeline": fixture["administrasi"]["timeline"]
                + [
                    {"jam": r["time"], "judul": r["title"], "catatan": ""}
                    for r in reversed(log)
                ],
            },
            "ringkasan_pesan_rina": {
                "terkirim_total": len(visits_rina),
                "sudah_dibaca_total": sum(
                    counts[s] for s in ["hadir", "dibaca", "jadwal_ulang"]
                ),
                "konfirmasi_hadir": counts["hadir"],
                "minta_jadwal_ulang": counts["jadwal_ulang"],
                "dibaca_belum_membalas": counts["dibaca"],
                "belum_dibaca": counts["terkirim"],
            },
        },
        "log": log,
    }


def now():
    return datetime.now(ZONE).strftime("%H.%M")
