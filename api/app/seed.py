"""Reproducible local synthetic dataset. Never imports patient contacts."""

from datetime import timedelta
from hashlib import blake2s
from random import Random
from secrets import token_urlsafe

from sqlalchemy import create_engine, text

from app.auth import hasher
from app.config import Settings
from app.db import DAY, clock, execute, lock_workspace, minute, pack, scalar
from app.routers.fixtures import WEB_FIXTURE

OPERATIONAL = """notifikasi, usulan_aksi, instruksi, keputusan_rencana, rencana_sesi,
    hasil_kunjungan, sumber_resource, slot, tindak_lanjut, pesan, sinyal, prediksi, kunjungan, pasien, sesi_praktik,
    jadwal_praktik, dokter, poli, integrasi, pengaturan"""


def generated_visit(session, prefix, number, rng):
    start = minute(session["jadwal"][:5])
    length = minute(session["jadwal"][-5:]) - start
    slot = start + (number - 1) * (length // session["pasien"])
    call = slot + rng.choice([5, 10, 15, 20])
    arrival = max(slot, call - 15)
    digest = blake2s(f"{prefix}/{number}".encode(), digest_size=8).hexdigest().upper()
    return {
        "kode_booking": "KD-" + digest,
        "antrean": number,
        "nama": f"Pasien Sintesis {digest[:5]}",
        "jenis": rng.choice(["baru", "kontrol"]),
        "slot_awal": clock(slot),
        "jam_datang": clock(arrival),
        "perkiraan_dipanggil": clock(call),
        "saran_berangkat": clock(arrival - rng.choice([9, 20, 40]) - 15),
        "status_pesan": rng.choice(["hadir", "terkirim", "dibaca", "jadwal_ulang"]),
    }


def populate(db, *, reset=False):
    lock_workspace(db)
    if scalar(db, "SELECT max(id) FROM demo_run") and not reset:
        return
    if reset:
        execute(db, "TRUNCATE " + OPERATIONAL)
    run = scalar(db, "INSERT INTO demo_run DEFAULT VALUES RETURNING id")
    settings = dict(
        WEB_FIXTURE["administrasi"]["pengaturan"],
        versi=1,
        batas_sinyal=60,
        menit_pilih_slot=30,
        jeda_batal=5,
        bobot_menganggur=0.5,
    )
    execute(db, "INSERT INTO pengaturan VALUES (1,cast(:v as jsonb))", v=pack(settings))
    execute(
        db, "INSERT INTO integrasi(id,status) VALUES ('fhir','dummy'),('csv','dummy')"
    )
    for profile in WEB_FIXTURE["administrasi"]["pengguna"]:
        email = profile["id"] + "@example.invalid"
        if not scalar(db, "SELECT 1 FROM pengguna WHERE email=:email", email=email):
            execute(
                db,
                "INSERT INTO pengguna(email,nama,peran,hash_password) VALUES (:email,:nama,:peran,:hash)",
                email=email,
                nama=profile["nama"],
                peran="admin" if profile["peran"] == "Admin RS" else "petugas",
                hash=hasher.hash(token_urlsafe(32)),
            )
    for base in WEB_FIXTURE["sesi"]:
        key = base["id"]
        execute(db, "INSERT INTO poli VALUES (:id,:nama)", id=key, nama=base["poli"])
        execute(
            db, "INSERT INTO dokter VALUES (:id,:id,:nama)", id=key, nama=base["dokter"]
        )
        execute(
            db,
            "INSERT INTO jadwal_praktik VALUES (:id,:id,:jadwal)",
            id=key,
            jadwal=base["jadwal"],
        )
        for offset in range(-30, 8):
            date = DAY + timedelta(days=offset)
            sid = key if offset == 0 else f"{key}-{date}"
            rng = Random(sid)
            session = dict(base, id=sid)
            if offset:
                scheduled = minute(base["jadwal"][:5])
                start = scheduled + (rng.randrange(0, 45) if offset < 0 else 0)
                session.update(
                    status="selesai" if offset < 0 else "terjadwal",
                    prediksi_mulai=clock(start),
                    rentang=f"{clock(start - 5)}-{clock(start + 10)}",
                    alasan="Riwayat jadwal sintesis",
                    konfirmasi_dokter="Praktik selesai" if offset < 0 else "Terjadwal",
                )
                session.pop("pindah_slot", None)
            execute(
                db,
                "INSERT INTO sesi_praktik(id,jadwal_id,tanggal,payload) VALUES (:id,:key,:day,cast(:v as jsonb))",
                id=sid,
                key=key,
                day=date,
                v=pack(session),
            )
            visits = (
                WEB_FIXTURE["antrean_rina"]
                if sid == "s-pd-rina"
                else [
                    generated_visit(session, sid, i, rng)
                    for i in range(1, session["pasien"] + 1)
                ]
            )
            params = [
                {
                    "kode": v["kode_booking"],
                    "nama": v["nama"],
                    "no": v["antrean"],
                    "sid": sid,
                    "status": v["status_pesan"],
                    "payload": pack(v),
                }
                for v in visits
            ]
            db.execute(
                text("INSERT INTO pasien VALUES (:kode,:nama,'dummy:' || :kode)"),
                params,
            )
            db.execute(
                text(
                    "INSERT INTO kunjungan VALUES (:kode,:kode,:sid,:no,cast(:payload as jsonb))"
                ),
                params,
            )
            if offset < 0:
                outcomes = []
                for v in visits:
                    attended = rng.random() >= 0.15
                    variation = rng.randint(-4, 25)
                    actual = minute(v["perkiraan_dipanggil"]) + variation
                    outcomes.append(
                        {
                            "kode": v["kode_booking"],
                            "hadir": attended,
                            "tunggu": max(0, actual - minute(v["jam_datang"]))
                            if attended
                            else None,
                            "awal": max(0, actual - minute(v["slot_awal"]))
                            if attended
                            else None,
                        }
                    )
                db.execute(
                    text(
                        "INSERT INTO hasil_kunjungan VALUES(:kode,:hadir,:tunggu,:awal)"
                    ),
                    outcomes,
                )
            if offset > 0:
                occupied = {v["slot_awal"] for v in visits}
                vacant = [
                    clock(t)
                    for t in range(scheduled + 5, minute(session["jadwal"][-5:]), 5)
                    if clock(t) not in occupied
                ]
                for index, jam in enumerate(vacant[:3], 1):
                    execute(
                        db,
                        "INSERT INTO slot VALUES (:id,:sid,:jam,NULL)",
                        id=f"{sid}-{index}",
                        sid=sid,
                        jam=jam,
                    )
                continue
            result = {
                "median": session["prediksi_mulai"],
                "rentang": session["rentang"],
            }
            pid = scalar(
                db,
                """INSERT INTO prediksi(sesi_id,model_versi,masukan,hasil)
                VALUES(:sid,'fixture-v1','{}',cast(:v as jsonb)) RETURNING id""",
                sid=sid,
                v=pack(result),
            )
            execute(
                db,
                "INSERT INTO sinyal(sesi_id,jenis,nilai) VALUES (:sid,'riwayat',cast(:v as jsonb))",
                sid=sid,
                v=pack({"tanggal": str(date), "alasan": session["alasan"]}),
            )
            execute(
                db,
                """INSERT INTO pesan(sesi_id,kode,prediksi_id,template,status,variabel)
                SELECT sesi_id,kode,:pid,'jam_datang',CASE WHEN payload->>'status_pesan' IN ('hadir','jadwal_ulang')
                THEN 'dibalas' ELSE payload->>'status_pesan' END,payload FROM kunjungan WHERE sesi_id=:sid""",
                pid=pid,
                sid=sid,
            )
            if offset == 0:
                execute(
                    db,
                    """INSERT INTO tindak_lanjut(kode,alasan,status) SELECT kode,
                    CASE payload->>'status_pesan' WHEN 'terkirim' THEN 'belum_dibaca' ELSE 'jadwal_ulang' END,'baru'
                    FROM kunjungan WHERE sesi_id=:sid AND payload->>'status_pesan' IN ('terkirim','jadwal_ulang')""",
                    sid=sid,
                )
                execute(
                    db,
                    """INSERT INTO pesan(sesi_id,template,status,variabel) VALUES
                    (:sid,'konfirmasi_dokter','terkirim',cast(:v as jsonb))""",
                    sid=sid,
                    v=pack(result),
                )
    return run


if __name__ == "__main__":
    settings = Settings()
    if settings.mode != "demo" or not settings.database_url:
        raise SystemExit("Seed memerlukan MODE=demo dan DATABASE_URL.")
    with create_engine(settings.database_url).begin() as connection:
        populate(connection)
