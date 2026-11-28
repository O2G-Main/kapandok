# KapanDok API

FastAPI memiliki dua mode pengembangan lokal. Tanpa `DATABASE_URL`, API membaca fixture M1. Dengan PostgreSQL, perintah dokter, pasien dan petugas tersimpan bersama. Jalankan dari folder `api/` dengan Python 3.12 dan uv.

```sh
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000
uv run pytest
uv run ruff check .
```

Kontrak awal tersedia di `GET /api/v1/meta`, `/openapi.json`, dan `/docs`.
Snapshot metadata berasal dari skenario simulasi. Atur `FRONTEND_ORIGINS`
sebagai array JSON untuk menambahkan origin pengembangan yang diizinkan.

Rujukan desain backend adalah [PRD Full Spek](../prd.md), terutama §6.1 dan §8.1.

M1 menyediakan GET §8.1 dalam mode demo, dengan nama field snake_case.
`GET /snapshot` menyajikan fixture web sintetis utuh untuk paritas tampilan.
Mode live tidak memasang rute fixture. SSE M1 hanya mengirim komentar pembuka.

Untuk preview frontend mode API, jalankan dari `web/`:

```sh
NEXT_PUBLIC_DATA_MODE=api NEXT_PUBLIC_API_URL=http://127.0.0.1:8000 pnpm dev --port 3001
```

Mode mock adalah default. Dengan mock di port 3000 dan API di port 3001,
`pnpm test:parity` membandingkan teks dan tautan halaman. Set `BROWSER_PATH`
untuk memakai Chromium yang tersedia secara lokal.

## Demo persisten dengan PostgreSQL 16

Jalankan PostgreSQL lokal dan buat database khusus `kapandok_demo` milik pengguna lokal. Dari `api/`, gunakan URL SQLAlchemy dengan driver psycopg. Contoh di bawah menggunakan autentikasi peer pada soket Unix standar. Untuk soket khusus, tambahkan parameter `host` dan `port` ke URL.

```sh
export MODE=demo
export DATABASE_URL='postgresql+psycopg:///kapandok_demo'
uv sync --locked
uv run alembic upgrade head
uv run python -m app.seed
uv run uvicorn app.main:app --host 127.0.0.1 --port 8011
```

Dari `web/`, jalankan frontend persisten dalam terminal lain. Untuk dua server Next.js bersamaan gunakan direktori build terpisah. Nilai `NEXT_PUBLIC_*` berlaku sejak build.

```sh
NEXT_PUBLIC_DATA_MODE=api NEXT_PUBLIC_BACKEND_PERSISTEN=1 NEXT_PUBLIC_API_URL=http://127.0.0.1:8011 pnpm dev --port 3001
```

`GET /api/v1/kesiapan` memeriksa run di PostgreSQL. Seed bisa diulang. Dataset berisi 30 hari riwayat, 9 November 2026 pukul 08.50 WIB, dan tujuh hari untuk slot pengganti. Hari utama berisi 90 kunjungan di lima sesi. Nama, kontak dan riwayat berasal dari fixture atau generator deterministik. Waktu tunggu historis adalah observasi buatan. Angka Lampiran C tetap merupakan evaluasi terpisah.

Buka portal dokter, pasien, sesi petugas dan layar lobi di profil browser berbeda. Pada sesi dr. Rina pilih **Ubah keputusan**, **Ubah jam mulai**, lalu **+30 menit**. Ibu Sri melihat jam berangkat 11.21, tiba 11.45, dan panggilan 12.00. Admin dapat memulihkan kondisi awal lewat Integrasi. Reset membuat run baru dan mempertahankan audit serta akun. Endpoint demo reset hanya berlaku pada database demo khusus. Semua pengiriman pesan masuk outbox lokal.

`GET /snapshot` menyajikan fixture kanonik untuk frontend demo. `GET /workspace` membutuhkan peran petugas/admin. Jadwal publik, kunjungan pemegang kode, dan layar lobi membaca proyeksi masing-masing. SSE mengirim ID perubahan dan jenis event setelah transaksi tersimpan. Klien membaca ulang proyeksinya saat terhubung kembali. Header `Idempotency-Key` berbentuk UUID memungkinkan pengulangan perintah. Kirim kunci yang sama hanya untuk aksi dan isi yang sama.

Adapter dummy FHIR dan CSV menghasilkan Practitioner, Schedule, Slot, dan Appointment. Uji koneksi membaca sumber lokal. Sinkronisasi menyimpan hasil pemetaan di tabel sumber. Operasi hanya membaca sisi sumber. Seluruh aksi peran demo ditujukan untuk localhost.

Pada jam demo, worker memeriksa sesi yang belum dikonfirmasi setiap lima menit mulai T-120. Sinyal baru dapat langsung masuk melalui `POST /predict/start`. Ketika sinyal tidak tersedia, Model 1 memakai riwayat sintesis. Pengingat dokter dikirim sekali sebelum eskalasi ke petugas. Reset mengembalikan jam acuan ke 08.50 WIB.

Untuk menguji JWT secara terpisah gunakan database tersendiri, `MODE=live`, dan `AUTH_SECRET` acak dari lingkungan. Setelah migrasi, buat admin awal dengan `uv run python -m app.create_admin`. Login melalui `POST /api/v1/auth/login`. Akun berikutnya dibuat admin. Mode live menolak header peran demo. Pemilihan peran pada frontend hackathon tetap memakai mode demo.

### Verifikasi

```sh
# Dari api/, suite kontrak fixture dijalankan tanpa DATABASE_URL.
env -u DATABASE_URL uv run pytest
uv run ruff check .
# Gunakan database uji khusus dengan nama berakhiran _test.
export KAPANDOK_TEST_DATABASE_URL='postgresql+psycopg:///kapandok_test'
DATABASE_URL="$KAPANDOK_TEST_DATABASE_URL" uv run alembic upgrade head
env -u DATABASE_URL uv run pytest tests/postgres_demo.py
uv run pytest ../ml/tests
uv run python -m ml.eval
uv run python -m app.demo_check --url http://127.0.0.1:8011/api/v1 --reset-demo
```

Dari `web/` gunakan `pnpm test:persisten --reset-demo` untuk uji empat profil browser. Kedua skrip dengan `--reset-demo` memulihkan dataset lokal sebelum dan sesudah pengujian. Uji paritas fixture tetap menggunakan server API M1 tanpa DATABASE_URL dan frontend API tanpa flag persisten.

## Penelusuran dampak dokter tertahan di localhost

Demo mentoring memakai dua snapshot sintesis di Neo4j Community 5.26 dan Java 21. PostgreSQL tetap menangani data operasional. Snapshot graph tidak mengikuti transaksi operasional atau mengirim pesan.

1. Jalankan instalasi Neo4j khusus demo dengan autentikasi aktif, HTTP di `127.0.0.1:7474`, dan Bolt di loopback. Tetapkan sandi untuk pengguna lokal `neo4j`.
2. Dari `api/`, baca sandi tanpa menampilkannya lalu isi snapshot dan mulai API.

   ```bash
   read -rs -p 'Sandi Neo4j lokal: ' GRAPH_PASSWORD
   export GRAPH_PASSWORD MODE=demo
   export FRONTEND_ORIGINS='["http://localhost:3011","http://127.0.0.1:3011"]'
   uv run python -m app.seed_graph
   uv run uvicorn app.main:app --host 127.0.0.1 --port 8012
   ```

3. Dari `web/` pada terminal lain, jalankan frontend.

   ```sh
   NEXT_PUBLIC_GRAPH_DEMO=1 NEXT_PUBLIC_DATA_MODE=api NEXT_PUBLIC_API_URL=http://127.0.0.1:8012 pnpm dev --port 3011
   ```

4. Buka [detail sesi dr. Rina](http://localhost:3011/app/sesi/s-pd-rina). Bandingkan kedua snapshot di panel **Dampak perubahan jadwal**. Popup asisten memakai snapshot terpilih dan bukti yang sama.

Endpoint baca `GET /api/v1/sesi/s-pd-rina/dampak?snapshot=sesudah` menerima `sebelum` atau `sesudah`. Akses membutuhkan peran demo petugas/admin. Fitur backend hanya aktif dalam mode demo saat `GRAPH_PASSWORD` tersedia. Kredensial hanya digunakan oleh API dan skrip seed.

**Bukti before/after untuk mentoring.** Pada detail sesi lama, petugas dapat membaca jam datang dan respons awal, tetapi layar itu tidak mencatat siapa yang sudah dikabari khusus untuk revisi +30. Jumlah layar yang diperlukan untuk mendapatkan daftar lengkap pada baseline tidak dapat diukur. Pada versi baru, daftar itu tersedia di satu layar detail sesi. Pada snapshot pagi terdapat 22 kunjungan dan belum ada pasien yang dilayani. Setelah konfirmasi +30, 21 kunjungan berubah, satu di antaranya sudah mendapat kabar pembaruan, sehingga 20 perlu dikabari. Satu kunjungan lain meminta jadwal ulang. Bukti pengiriman pembaruan untuk antrean pertama sengaja ditambahkan sebagai contoh sintesis, terpisah dari respons pesan awal. Jarak hanya memengaruhi saran berangkat. Ini inisiatif tim setelah mentoring.

### Ringkasan laporan operasional

Dalam demo persisten, admin dapat membuka `GET /api/v1/laporan/ringkasan` dengan filter opsional `tanggal_awal`, `tanggal_akhir` (YYYY-MM-DD) dan `poli`. Tanpa filter, rentang mencakup semua sesi historis sebelum hari demo. `ringkasan` dan `harian` hanya memasukkan kunjungan dengan pengamatan waktu tunggu lengkap pada kedua kondisi. Selisih adalah rerata selisih sebelum pembulatan; proporsi lebih dari 60 menit memakai jumlah kunjungan terukur sebagai penyebut. Sumber contoh satu revisi di halaman laporan tetap dua snapshot Neo4j. Untuk melihat kedua sumber bersamaan, aktifkan konfigurasi PostgreSQL persisten dan konfigurasi graph lokal pada proses API/frontend yang sama.
