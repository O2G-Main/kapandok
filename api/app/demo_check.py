"""Verify a disposable local demo via HTTP, and restore its canonical snapshot."""

import argparse
import json
from time import perf_counter
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from uuid import uuid4


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:8000/api/v1")
    parser.add_argument(
        "--reset-demo",
        required=True,
        action="store_true",
        help="Pulihkan dataset demo sebelum dan sesudah uji",
    )
    args = parser.parse_args()
    if urlsplit(args.url).hostname not in ("localhost", "127.0.0.1", "::1"):
        raise SystemExit("Gunakan API localhost.")

    def call(path, body=None, role=None):
        headers = {"Content-Type": "application/json", "Idempotency-Key": str(uuid4())}
        if role:
            headers["X-Demo-Role"] = role
        request = Request(
            args.url + path,
            data=json.dumps(body).encode() if body is not None else None,
            headers=headers,
        )
        with urlopen(request, timeout=90) as response:
            return json.load(response)

    assert call("/meta")["mode"] == "demo" and call("/kesiapan")["siap"]
    try:
        for i in range(2):
            call("/demo/reset", {}, "admin")
            start = perf_counter()
            call(
                "/demo/dokter/s-pd-rina/balasan",
                {"tombol": "ubah_jam", "menit": 30, "prediksi_mulai": "10.15"},
            )
            v = call("/kunjungan?kode=KD-4812")
            assert (
                v["sesi"]["prediksi_mulai"],
                *(
                    v["kunjungan"][k]
                    for k in ("saran_berangkat", "jam_datang", "perkiraan_dipanggil")
                ),
            ) == ("10.45", "11.21", "11.45", "12.00")
            call("/demo/pasien/KD-4812/balasan", {"tombol": "hadir"})
            assert (
                call("/workspace", role="petugas")["data"]["antrean_rina"][11][
                    "status_pesan"
                ]
                == "hadir"
            )
            assert (
                next(s for s in call("/publik/jadwal") if s["id"] == "s-pd-rina")[
                    "prediksi_mulai"
                ]
                == "10.45"
            )
            forecast = call(
                "/predict/start",
                {
                    "sesi_id": "s-pd-rina",
                    "jam_resmi": "09.00",
                    "penyebab": "operasi",
                    "beban_tersisa_menit": 85,
                    "kebiasaan_telat": 15,
                },
                "petugas",
            )["result"]
            messages = call("/pesan?sesi_id=s-pd-rina", role="petugas")
            confirmation = next(
                m
                for m in reversed(messages)
                if m["template"] == "konfirmasi_dokter"
                and m["variabel"].get("model_versi") == forecast["model_versi"]
            )
            call(f"/pesan/{confirmation['id']}/balasan", {"tombol": "sesuai_prediksi"})
            plan = "/plans/s-pd-rina"
            call(plan + "/check", {}, "petugas")
            proposed = call(plan + "/solve", {}, "petugas")["result"]
            assert len(proposed["after"]) == 22
            call(plan + "/decision", {"status": "approved"}, "petugas")
            instruction = call(plan + "/instructions", role="petugas")[0]
            call(f"/instructions/{instruction['id']}/ack", {}, "petugas")
            messages = call("/pesan?sesi_id=s-pd-rina", role="petugas")
            update = next(
                m
                for m in reversed(messages)
                if m["kode_booking"] == instruction["kode"]
                and m["template"] == "jam_datang"
            )
            call(f"/pesan/{update['id']}/balasan", {"tombol": "hadir"})
            elapsed = perf_counter() - start
            assert elapsed < 180
            print(
                f"Putaran {i + 1}: empat proyeksi, prediksi, SAA, instruksi dan balasan dalam {elapsed:.2f} detik"
            )
    finally:
        call("/demo/reset", {}, "admin")
        assert (
            call("/kunjungan?kode=KD-4812")["kunjungan"]["saran_berangkat"] == "10.51"
        )


if __name__ == "__main__":
    main()
