"""Populate only the two KapanDok event snapshots in a dedicated local Neo4j."""

from app.config import Settings
from app.db import clock, minute
from app.impact_graph import transaction
from app.routers.fixtures import WEB_FIXTURE as SEED

WRITE = """
MERGE (e:KdPeristiwa {id: $snapshot, sesi_id: $sesi_id})
SET e.alasan=$alasan, e.mulai=$mulai, e.ambang=$ambang
MERGE (d:KdDokter {nama: $dokter})
MERGE (s:KdSesi {id: $sesi_id})
MERGE (e)-[:MENAHAN]->(d)
MERGE (d)-[:BERTUGAS]->(s)
WITH e,s UNWIND $visits AS item
MERGE (v:KdKunjungan {id:item.kode})
SET v.antrean=item.antrean
MERGE (p:KdPasien {id:item.kode})
SET p.nama=item.nama
MERGE (s)-[:MEMILIKI]->(v)
MERGE (v)-[:UNTUK]->(p)
MERGE (e)-[r:MEMOTRET]->(v)
SET r=item.bukti
"""


def statements():
    session = SEED["sesi"][0]
    for snapshot, delay in [("sebelum", 0), ("sesudah", 30)]:
        visits = []
        for patient in SEED["antrean_rina"]:
            status = patient["status_pesan"]
            evidence = {
                "layanan": "jadwal_ulang" if status == "jadwal_ulang" else "terjadwal",
                "respons_awal": status,
                # One explicitly synthetic delivery receipt for the NEW schedule.
                "sudah_dikabari": bool(delay and patient["antrean"] == 1),
                "selisih_menit": delay if status != "jadwal_ulang" else 0,
            }
            for key in ["jam_datang", "saran_berangkat", "perkiraan_dipanggil"]:
                evidence[key + "_awal"] = patient[key]
                evidence[key] = clock(minute(patient[key]) + evidence["selisih_menit"])
            visits.append(
                {
                    "nama": patient["nama"],
                    "kode": patient["kode_booking"],
                    "antrean": patient["antrean"],
                    "bukti": evidence,
                }
            )
        yield {
            "statement": WRITE,
            "parameters": {
                "snapshot": snapshot,
                "sesi_id": session["id"],
                "dokter": session["dokter"],
                "alasan": session["alasan"],
                "mulai": clock(minute(session["prediksi_mulai"]) + delay),
                "ambang": SEED["administrasi"]["pengaturan"]["ambang_perubahan"],
                "visits": visits,
            },
        }


if __name__ == "__main__":
    config = Settings()
    if config.mode != "demo" or not config.graph_password:
        raise SystemExit(
            "Atur MODE=demo dan GRAPH_PASSWORD untuk database Neo4j lokal."
        )
    transaction(config, list(statements()), timeout=60)
    print("Dua snapshot lokal siap.")
