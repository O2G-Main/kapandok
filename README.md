<img src="web/src/app/icon.svg" width="64" height="64" alt="Logo KapanDok">

# KapanDok

**Pasien tahu kapan harus berangkat, bahkan saat jam praktik dokter berubah.**

KapanDok memperkirakan jam mulai praktik, meminta konfirmasi dokter lewat satu ketukan, lalu menghitung jam datang setiap pasien. Petugas poli dapat melihat siapa yang sudah membaca kabar, siapa yang akan hadir, dan siapa yang perlu dibantu memilih jadwal baru.

[![Frontend CI](https://github.com/O2G-Main/kapandok/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/O2G-Main/kapandok/actions/workflows/ci.yml)

[Mulai cepat](#mulai-cepat) · [Coba alur pasien](#coba-alur-pasien) · [Demo dengan PostgreSQL](api/README.md#demo-persisten-dengan-postgresql-16) · [Spesifikasi produk](prd.md)

## Mulai cepat

Untuk menjelajahi aplikasi, cukup jalankan frontend. Mode bawaan memakai data sintesis dari repo dan dapat dibuka tanpa akun layanan eksternal. Gunakan Node.js 22 dengan Corepack, sesuai konfigurasi CI.

```sh
git clone https://github.com/O2G-Main/kapandok.git
cd kapandok/web
corepack enable
corepack prepare pnpm@12.16.1 --activate
pnpm install --frozen-lockfile
pnpm dev
```

Buka [halaman masuk lokal](http://localhost:3000/masuk). Pilih **Petugas poli** untuk melihat sesi hari ini atau **Admin** untuk menjelajahi pengaturan dan sumber data. Pasien bisa langsung membuka kunjungannya melalui tautan pribadi.

## Coba alur pasien

Pada contoh 9 November 2026, praktik dr. Rina Setyaningsih, Sp.PD dijadwalkan pukul **09.00**. Prediksi mulai menunjukkan **10.15**, dengan rentang **10.05–10.30**. Berikut cara membaca perubahan itu dari tiga sisi.

| Buka di localhost | Yang bisa dicoba |
| --- | --- |
| [Portal dokter](http://localhost:3000/dokter/s-pd-rina) | Lihat sesi hari ini, setujui prediksi, atau pilih waktu mulai baru. |
| [Kunjungan Ibu Sri](http://localhost:3000/k/KD-4812) | Lihat antrean **12**, jam tiba **11.15**, dan perkiraan dipanggil **11.30**. Dengan perjalanan 9 menit, cadangan 5 menit, dan parkir 10 menit, saran berangkatnya **10.51**. |
| [Detail sesi petugas](http://localhost:3000/app/sesi/s-pd-rina) | Pantau konfirmasi dokter, antrean pasien, dan tindak lanjut dalam satu sesi. |

Untuk pengunjung rumah sakit, [jadwal publik](http://localhost:3000/jadwal) bisa dibuka dari ponsel. [Layar ruang tunggu](http://localhost:3000/layar/ruang-tunggu) ditujukan untuk TV atau monitor di lobi.

## Pilih mode pengembangan

| Mode | Kapan digunakan | Sumber data |
| --- | --- | --- |
| Mock | Menjelajahi layar dan alur di satu browser | Fixture bawaan frontend |
| API berbasis fixture | Membandingkan tampilan frontend dengan kontrak baca API | FastAPI tanpa `DATABASE_URL` |
| API persisten | Mendemokan perubahan jadwal di beberapa browser sekaligus | FastAPI dan PostgreSQL 16, dengan audit, outbox pesan, dan pembaruan melalui SSE |

Untuk demo lintas peran, jalankan migrasi dan seed, lalu buka dokter, pasien, dan petugas di profil browser terpisah. Ubah jam dokter **+30 menit**. Pada kunjungan Ibu Sri, saran berangkat menjadi **11.21**, jam tiba **11.45**, dan perkiraan dipanggil **12.00**. Perintah penyiapan dan pemulihan demo tersedia di [panduan backend](api/README.md).

**Batas demo.** Semua identitas dan riwayat kunjungan menggunakan data sintesis. Chat WhatsApp berjalan di dalam aplikasi dan pesan dicatat di outbox lokal. Adapter SIMRS membaca sumber FHIR atau CSV contoh. Angka evaluasi model berasal dari pengujian sintetis.

## Isi repositori

| Direktori | Isi |
| --- | --- |
| [web/](web/) | Antarmuka pasien, dokter, petugas, admin, dan layar lobi. Next.js, TypeScript, Tailwind CSS, dan Motion. |
| [api/](api/) | FastAPI dengan kontrak `/api/v1`, aturan sesi, akses data SQLAlchemy, dan migrasi Alembic. |
| [ml/](ml/) | Model prediksi mulai, estimasi durasi dan peluang ketidakhadiran, serta optimasi jam datang berbasis skenario. |
| [docs/](docs/) | Brief produk, keputusan desain, seed kanonik, dan bahan riset. |

## Verifikasi

Jalankan dari direktori yang sesuai.

```sh
# web/
pnpm test
pnpm build
pnpm typecheck
pnpm lint
pnpm dlx knip
```

```sh
# api/ dengan Python 3.12 dan uv
env -u DATABASE_URL uv run pytest
uv run ruff check .
uv run pytest ../ml/tests
```

Pengujian paritas mock/API dan pengujian transaksi PostgreSQL memiliki prasyarat tersendiri. Lihat [panduan pengujian API](api/README.md#verifikasi) dan [workflow CI frontend](.github/workflows/ci.yml).

KapanDok dikembangkan oleh tim **Hadi Sudah Membaik** untuk tantangan **RS-01** pada UMS Health Innovation Hackathon 2026, dengan konteks layanan rawat jalan RS AR Fachrudin UMS.
