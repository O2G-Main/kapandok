"""Transactional commands. All callers hold the demo workspace transaction lock."""

from fastapi import HTTPException

from app.db import clock, execute, minute, pack, rows, scalar
from app.workspace import config, now, session, visits


def store_prediction(db, sid, version, inputs, result):
    params = {
        "sid": sid,
        "version": version,
        "inputs": pack(inputs),
        "result": pack(result),
    }
    pid = scalar(
        db,
        """INSERT INTO prediksi(sesi_id,model_versi,masukan,hasil)
        VALUES (:sid,:version,cast(:inputs as jsonb),cast(:result as jsonb)) ON CONFLICT DO NOTHING RETURNING id""",
        **params,
    )
    return pid or scalar(
        db,
        "SELECT id FROM prediksi WHERE sesi_id=:sid AND model_versi=:version AND masukan=cast(:inputs as jsonb)",
        **params,
    )


def save_visit(db, v):
    execute(
        db,
        "UPDATE kunjungan SET payload=cast(:v as jsonb) WHERE kode=:code",
        v=pack(v),
        code=v["kode_booking"],
    )


def enqueue(db, sid, pid, v, template, hold=0):
    execute(
        db,
        """INSERT INTO pesan(sesi_id,kode,prediksi_id,template,status,variabel,tersedia_pada)
        VALUES (:sid,:code,:pid,:template,'antre',cast(:v as jsonb),now()+make_interval(mins=>:hold))
        ON CONFLICT(kode,prediksi_id) DO NOTHING""",
        sid=sid,
        code=v["kode_booking"],
        pid=pid,
        v=pack(v),
        template=template,
        hold=hold,
    )


def follow_up(db, code, reason, delay=0):
    execute(
        db,
        """INSERT INTO tindak_lanjut VALUES (:code,:reason,'baru',now()+make_interval(mins=>:delay))
        ON CONFLICT(kode) DO UPDATE SET alasan=excluded.alasan,status='baru',jatuh_tempo=excluded.jatuh_tempo""",
        code=code,
        reason=reason,
        delay=delay,
    )


def doctor(db, sid, button, delay, expected, *, manual=False):
    s = session(db, sid)
    if (
        s["status"] in ("berjalan", "batal", "selesai")
        or expected != s["prediksi_mulai"]
    ):
        raise HTTPException(409, "Sesi telah berubah")
    if not manual and (button == "ubah_jam") != (delay in (15, 30, 60)):
        raise HTTPException(422, "Pilih penyesuaian jam yang sesuai")
    start = clock(minute(expected) + delay)
    cancelled = button == "batal"
    s.update(
        prediksi_mulai=start,
        status="batal" if cancelled else "terlambat_terkonfirmasi",
        konfirmasi_dokter=("Batal praktik" if cancelled else "Dikonfirmasi dokter")
        + " · "
        + now(),
    )
    version = scalar(
        db,
        "UPDATE sesi_praktik SET payload=cast(:v as jsonb),versi=versi+1 WHERE id=:sid RETURNING versi",
        v=pack(s),
        sid=sid,
    )
    pid = store_prediction(
        db,
        sid,
        "dokter-v1",
        {"versi": version},
        {"median": start, "rentang": s["rentang"], "sumber": "dokter"},
    )
    threshold = config(db)["ambang_perubahan"]
    for v in visits(db, sid):
        shift = (
            max(delay, minute(v["slot_awal"]) - minute(v["jam_datang"])) if delay else 0
        )
        if shift:
            for key in ("jam_datang", "perkiraan_dipanggil", "saran_berangkat"):
                v[key] = clock(minute(v[key]) + shift)
            save_visit(db, v)
        if cancelled or abs(shift) >= threshold:
            enqueue(db, sid, pid, v, "praktik_batal" if cancelled else "jam_datang")
        if cancelled:
            follow_up(db, v["kode_booking"], "jadwal_ulang")
    execute(
        db,
        "INSERT INTO notifikasi(sesi_id,subtitle) VALUES (:sid,:title)",
        sid=sid,
        title=s["konfirmasi_dokter"],
    )
    return s


def patient_reply(db, code, button, message_id=None):
    found = rows(
        db, "SELECT payload,sesi_id FROM kunjungan WHERE kode=:code", code=code
    )
    if not found:
        raise HTTPException(404, "Kunjungan tidak ditemukan")
    v = found[0]["payload"]
    if button == "hadir" and session(db, found[0]["sesi_id"])["status"] == "batal":
        raise HTTPException(409, "Praktik sudah dibatalkan")
    v["status_pesan"] = button
    save_visit(db, v)
    execute(
        db,
        """UPDATE pesan SET status='dibalas', balasan=:button WHERE id=(SELECT max(id) FROM pesan
        WHERE kode=:code AND tersedia_pada<=now() AND (:mid=0 OR id=:mid))""",
        code=code,
        button=button,
        mid=message_id or 0,
    )
    if button == "jadwal_ulang":
        follow_up(db, code, button, config(db)["menit_pilih_slot"])
    else:
        execute(
            db, "UPDATE tindak_lanjut SET status='selesai' WHERE kode=:code", code=code
        )
    return v


def move_visit(db, visit, sid):
    code = visit["kode_booking"]
    previous = scalar(db, "SELECT sesi_id FROM kunjungan WHERE kode=:code", code=code)
    execute(
        db,
        "UPDATE kunjungan SET sesi_id=:sid, antrean=:no, payload=cast(:v as jsonb) WHERE kode=:code",
        sid=sid,
        no=visit["antrean"],
        v=pack(visit),
        code=code,
    )
    for key in (previous, sid):
        execute(
            db,
            """UPDATE sesi_praktik SET versi=versi+1,payload=jsonb_set(payload,'{pasien}',
            to_jsonb((SELECT count(*) FROM kunjungan WHERE sesi_id=:key))) WHERE id=:key""",
            key=key,
        )


def reserve(db, code, slot_id):
    matches = rows(
        db,
        """SELECT s.id,s.jam,s.dipesan_oleh,s.sesi_id FROM slot s JOIN sesi_praktik tujuan ON tujuan.id=s.sesi_id
        JOIN kunjungan k ON k.kode=:code JOIN sesi_praktik asal ON asal.id=k.sesi_id
        WHERE s.id=:slot AND asal.jadwal_id=tujuan.jadwal_id AND tujuan.tanggal>asal.tanggal FOR UPDATE OF s""",
        code=code,
        slot=slot_id,
    )
    if not matches:
        raise HTTPException(404, "Slot pengganti tidak ditemukan")
    slot = matches[0]
    if slot["dipesan_oleh"] or scalar(
        db, "SELECT id FROM slot WHERE dipesan_oleh=:code", code=code
    ):
        raise HTTPException(409, "Slot atau kunjungan sudah dipesan")
    execute(
        db, "UPDATE slot SET dipesan_oleh=:code WHERE id=:slot", code=code, slot=slot_id
    )
    visit = patient_reply(db, code, "jadwal_ulang")
    travel = minute(visit["jam_datang"]) - minute(visit["saran_berangkat"])
    number = scalar(
        db,
        "SELECT coalesce(max(antrean),0)+1 FROM kunjungan WHERE sesi_id=:sid",
        sid=slot["sesi_id"],
    )
    visit.update(
        slot_pengganti=slot_id,
        jam_pengganti=slot["jam"],
        antrean=number,
        slot_awal=slot["jam"],
        jam_datang=slot["jam"],
        saran_berangkat=clock(minute(slot["jam"]) - travel),
        perkiraan_dipanggil=clock(minute(slot["jam"]) + 15),
    )
    move_visit(db, visit, slot["sesi_id"])
    execute(db, "UPDATE tindak_lanjut SET status='selesai' WHERE kode=:code", code=code)
    enqueue(
        db,
        scalar(db, "SELECT sesi_id FROM kunjungan WHERE kode=:code", code=code),
        None,
        visit,
        "slot_pengganti",
        config(db)["jeda_batal"],
    )
    return visit
