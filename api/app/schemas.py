from typing import Literal

from pydantic import BaseModel


class Meta(BaseModel):
    schema_version: Literal["1"] = "1"
    mode: Literal["demo", "live"]
    date: str
    now: str
    horizon: int
    snapshot_label: str


class Sesi(BaseModel):
    id: str
    poli: str
    dokter: str
    jadwal: str
    prediksi_mulai: str
    rentang: str
    alasan: str
    konfirmasi_dokter: str
    pasien: int
    status: str
    pindah_slot: str | None = None


class Kunjungan(BaseModel):
    antrean: int
    nama: str
    jenis: Literal["kontrol", "baru"]
    slot_awal: str
    perkiraan_dipanggil: str
    jam_datang: str
    saran_berangkat: str
    status_pesan: str
    kode_booking: str


class Prediksi(BaseModel):
    median: str
    lo90: str
    hi90: str
    alasan: str


class SesiView(BaseModel):
    sesi: Sesi
    prediksi: Prediksi | None
    antrean: list[Kunjungan]
    pesan: list[dict[str, str | int]]


class KunjunganView(BaseModel):
    sesi: Sesi
    kunjungan: Kunjungan
