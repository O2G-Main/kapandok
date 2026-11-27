# PRD Full Spek — KapanDok

**Status:** Draf brainstorm, 27 Nov 2026 — belum ACC tim. Revisi sore 27 Nov 2026: §6.1 backend lengkap pola MilkGraph + §8 kontrak API `/api/v1` ditambahkan atas jawaban Lucky “contek pola dia”.

Turunan dan perluasan dari [docs/01-PRD.md](docs/01-PRD.md) repo Orang2-BU/kapandok (12 Okt 2026, status Draf — menunggu ACC), proposal HACKATHON_DEEPTECH, [docs/03-ARCHITECTURE.md](docs/03-ARCHITECTURE.md), dan keputusan Lucky 27 Nov 2026 (Q1–Q5).

Kalau ada konflik: keputusan Lucky 27 Nov > proposal yang sudah disubmit > PRD lama 12 Okt.

Semua angka dampak dan akurasi adalah simulasi data sintetis, bukan data RS AR Fachrudin, sampai ada izin dan data historis anonim mitra.

## 0. Identitas produk

| Item | Isi |
|---|---|
| Nama | KapanDok |
| Judul | KapanDok: Prediksi Jam Mulai Praktik Dokter dan Optimasi Jam Datang Pasien untuk Notifikasi Proaktif Rawat Jalan |
| Lomba | UMS Health Innovation Hackathon 2026, tantangan RS-01: Informasi Jadwal Dokter dan Notifikasi Perubahan untuk Pasien |
| Mitra | RS AR Fachrudin UMS, Surakarta |
| Tim | Hadi Sudah Membaik — Hadi Akram Ramadhan (ketua), Aji Seto Arifianto, S.ST., M.T. (dosen pembimbing), Muchamad Lucky Ramadhan (AI Engineer, Model 1–3), Mohammad Yassir Thoriq Fathirurrizqy / Fatir (Back-End, API + integrasi SIMRS/WA), Krisna Panca Dewa (Front-End, web petugas/pasien + alur WA), Aditya Fadni Athaullah (Hilirisasi Bisnis, model bisnis, KI, validasi pengguna) |
| Repo | https://github.com/Orang2-BU/kapandok.git — HEAD remote per 27 Nov 2026: `62d72ef` (ci: Dockerfile, GitHub Actions, Dokploy). Satu commit di depan clone lokal `ee17e52`. |
| Web live | https://kapan-dok.hadooyy.my.id/ — per 26 Nov 2026 masih Fase 0 mockup statis, data simulasi, tanpa WA nyata |
| TKT | Awal 3 (bukti konsep lewat simulasi), target 6 April 2027 lewat uji coba di 1–2 poliklinik |
| Dana | Tidak ada dana pengembangan. Semua pilihan harus jalan dengan biaya nol: layanan gratis, lokal, atau yang sudah dimiliki tim (Dokploy, OSRM publik, simulator di web). WA Business API asli dan SIMRS asli tidak diasumsikan sudah dibayar atau sudah ada aksesnya. |
| Bahasa UI | Indonesia, jam 10.15, label “Data simulasi” di setiap layar, font Plus Jakarta Sans |

## 1. Pitch satu kalimat

Untuk pasien rawat jalan dan petugas poli yang kerepotan karena jadwal dokter berubah hampir setiap hari, KapanDok adalah sistem jadwal berbasis AI yang memprediksi jam mulai praktik dokter dan memberi setiap pasien jam datang pribadi lewat WhatsApp, tidak seperti notifikasi antrean biasa yang baru bereaksi setelah dokter atau petugas mengabari.

## 2. Masalah, pengguna, dan nilai

### 2.1 Masalah

- Jadwal dokter berubah hampir setiap hari akibat tindakan darurat, operasi melebihi estimasi, dan visite rawat inap, lalu dikabarkan manual via WhatsApp oleh petugas (konfirmasi mitra via panitia, Okt 2026).
- Standar waktu tunggu rawat jalan ≤ 60 menit (Permenkes 30/2022). Rerata di RS Tipe C Depok mencapai 86 menit dengan penyebab utama keterlambatan dokter spesialis. Sebanyak 68% pasien BPJS di RS Islam Siti Khadijah Palembang menunggu lebih dari 60 menit akibat jadwal dokter yang tidak konsisten (literatur, bukan data mitra).
- Dokter yang terlambat sering tidak memberi tahu petugas. Audit klinik di Inggris mencatat sekitar 50% pasien diberi tahu sesuai protokol.
- Slot batal mendadak jarang terisi ulang dan jadwal ulang cenderung mundur.

### 2.2 Pengguna

| Pengguna | Pekerjaan / kebutuhan | Kanal |
|---|---|---|
| Petugas poli | Mengabari pasien terdampak tanpa WA manual satu per satu, melihat siapa yang membaca dan membalas | Web petugas |
| Pasien rawat jalan, termasuk lansia dan JKN/BPJS | Tahu kapan berangkat, konfirmasi atau jadwal ulang tanpa instal aplikasi | WhatsApp + web publik |
| Dokter | Konfirmasi satu ketukan hanya bila sinyal kurang | WhatsApp saja, tanpa halaman web dokter |
| Admin / manajemen RS | Kelola dokter, poli, jadwal, ambang, template, dan laporan waktu tunggu | Web admin |
| Juri | Menilai fungsionalitas, kesesuaian, inovasi, dampak, komponen lokal, KI dan hilirisasi | Demo live + video maks 2 menit |

### 2.3 Nilai dan bukti (simulasi)

- Sebelum: WA manual lambat, tidak semua pasien terkabari, tanpa pelacakan baca/balas.
- Alur: sinyal RS → prediksi → konfirmasi dokter → optimasi antrean → WA Hadir / Jadwal ulang.
- Lampiran C (sintetis): rerata tunggu 35,5 → 16,8 menit, tunggu > 60 menit 20,2% → 4,6%, cakupan interval 90% sebesar 93,4% pada 1.000 hari uji, MAE 16,0 menit.
- Target uji coba belum tervalidasi: rerata menuju ≤ 60 menit, ≥ 90% pasien terdampak dikabari sebelum berangkat, MAE ≤ 15 menit, cakupan 90%, dan ≥ 30% slot batal terisi ulang.
- **North Star:** persentase pasien terdampak yang menerima jam datang baru sebelum berangkat.

### 2.4 Alternatif

| Alternatif | Kelemahan |
|---|---|
| WA manual | Lambat, cakupan tidak lengkap, tanpa pelacakan baca/balas |
| Mobile JKN | Bergantung pada pembaruan RS, tanpa prediksi keterlambatan |
| Chup, Siagga, chatbot WA klinik | Reaktif, perubahan diinput admin |
| Phreesia, Waitly AI (AS) | Fokus mengisi slot batal, tidak ada di Indonesia dan tidak memprediksi keterlambatan dokter |

## 3. Strategi dan model bisnis

| Bagian | Isi |
|---|---|
| Visi | Tidak ada pasien yang berangkat terlalu awal atau menunggu tanpa kabar karena jadwal berubah. |
| Segmen dan JTBD | RS C/B dengan poli spesialis ramai, mulai dari RS AR Fachrudin UMS. “Kabari semua pasien yang terdampak dengan benar tanpa menghabiskan pagi saya.” |
| Pembeda | Sinyal operasi/visite, optimasi per pasien, interval conformal, adapter agnostik terhadap vendor. |
| Biaya | Kanal WhatsApp yang sudah digunakan pasien, model sesuai pola RS, nol atau nyaris nol saat hackathon. |
| Trade-off | Tidak membuat SIMRS, aplikasi mobile pasien, telemedicine atau pembayaran. |
| Metrik | North Star, rerata dan % tunggu > 60 menit, MAE, cakupan, konfirmasi pasien dan respons dokter. |
| GTM | Sales-led ke manajemen lewat pilot, lalu jejaring RS Muhammadiyah / 'Aisyiyah. |
| Kapabilitas | Bangun model, optimizer, web. Mitra WhatsApp Business dan integrasi API/FHIR. |
| Can't / Won't | Vendor SIMRS fokus klinis/billing, aplikasi antrean nasional tidak punya sinyal operasional per RS. |

Asumsi bisnis proposal: Rp500 ribu/poli/bulan, atau Rp4 juta untuk 8 poli. Perubahan hampir setiap hari × ±22 pasien × ±2 menit × 22 hari kerja ≈ 15 jam petugas/poli/bulan, ditambah pengurangan keluhan tunggu. Harga di bawah biaya waktu yang dihemat. Biaya meliputi hosting, layanan model, template WhatsApp sesuai tarif Meta, dan pendampingan per RS.

| Hipotesis | Cara membuktikan |
|---|---|
| H1 Sinyal OK/visite tersedia di SIMRS | Pembekalan/klinik. Fallback riwayat + konfirmasi dokter. |
| H2 Dokter bersedia konfirmasi satu ketukan | Uji 3–5 dokter, ukur tingkat dan waktu respons. |
| H3 Pasien membaca dan membalas sebelum berangkat | Ukur status pada pilot 1–2 poli. |

H1–H3 belum terbukti per 27 Nov. Debrief klinik 6 Nov belum ada pada catatan Cecep (diminta 6 Nov 13.20 WIB, belum dijawab s.d. 7 Nov 18.33 WIB). Pertanyaan mitra mencakup kelengkapan sinyal SIMRS, izin data anonim/etik/UU PDP dan PIC, baseline waktu tunggu per poli, kelayakan dan kanal konfirmasi dokter, serta poli dan PIC pertama untuk uji coba.

## 4. Alur inti (end-to-end)

1. Baca jadwal dan sinyal operasi, visite, serta riwayat setiap ada sinyal baru atau berkala dari T-120.
2. Model 1 menghasilkan estimasi dan rentang 90%. Rentang terlalu lebar atau kurang sinyal pada T-60 memicu konfirmasi WA dokter.
3. Model 2–3 memakai durasi dan peluang no-show untuk optimasi jam datang dengan SAA.
4. Kirim jam datang, perkiraan dipanggil, saran berangkat, dan tombol Hadir / Jadwal ulang. Saat batal, tawarkan slot pengganti.
5. Petugas memantau terkirim/dibaca/hadir/jadwal ulang dan menangani pasien yang belum merespons.

Seed Senin 9 Nov 2026 pukul 08.50: dr. Rina Setyaningsih, Sp.PD, Penyakit Dalam, jadwal 09.00–13.00, 22 pasien. Prediksi 10.15, rentang 10.05–10.30, konfirmasi 08.41. Ibu Sri Wahyuni, antrean 12, KD-4812, berangkat 10.45, dipanggil 11.30. dr. Agus tampil “Batal”.

## 5. Keputusan arsitektur 27 Nov 2026 (Q1–Q5, Lucky)

Arah sesudah Day 1 dan menuju Grand Final. “Asalkan direction ada, bisa kita atasi semuanya.”

| ID | Keputusan | Konsekuensi |
|---|---|---|
| Q1 | Simulator WA native React dengan chat dokter/pasien, state machine browser, template dan maksimum 3 quick reply. WA Cloud API asli Fase 1. | Day 1 tanpa token, nomor uji, template Meta atau webhook. Juri diberi tahu bahwa ini simulasi. |
| Q2 | Lucky dan Cecep eksplorasi adapter agnostik berbasis FHIR (Appointment, Schedule, Slot, Practitioner) + SATUSEHAT. Dummy dan kontrak dulu, P21 status/sinkron/log/uji. | Ganti adapter tanpa mengubah inti. Belum ada klaim SIMRS asli. |
| Q3 | Port skrip Lampiran C (175 baris, GradientBoosting + kuantil + conformal) ke FastAPI `POST /predict/start` dan `POST /optimize/arrivals`. | Model 1–3 berjalan pada data sintetis berlabel. Cakupan 85–95%, MAE ≤ 15–16 menit, CPU < 500 ms untuk 300 skenario SAA. |
| Q4 | Usahakan PostgreSQL, seed, akun admin, auth dan guard petugas/admin. Drizzle/Auth.js adalah pilihan awal yang diganti §6.1. Dokploy tersedia untuk deploy manual tanpa env wajib bagi mockup. | DB hanya dengan opsi zero-cost terverifikasi. Admin/petugas publik pada mockup dan wajib ditutup sebelum pilot, tidak harus Day 1. |
| Q5 | Pertahankan travel planner OSRM. GPS dengan izin atau lokasi simulasi, durasi mobil otomatis, jam berangkat = datang − durasi − parkir 10 − buffer 5. | Rute gagal menghapus estimasi lama, menampilkan pesan dan mempertahankan seed. Satu-satunya panggilan eksternal live Day 1. Satukan contoh 6,7 km / 9 menit / 10.51 dan 12 km / 30 menit / 10.30 sebelum Grand Final. |

## 6. Arsitektur sistem

```text
SIMRS → adapter sistem-agnostik (REST/FHIR) → inti KapanDok + PostgreSQL
                                                   ↕ state JSON
                                              Model 1 │ 2 │ 3
Inti → simulator WA Day 1 / Cloud API Fase 1 bila ada nomor uji
     → dokter: Sesuai prediksi / Ubah jam mulai (+15/+30/+60) / Batal praktik
     → pasien: Hadir / Jadwal ulang / slot pengganti bila batal
     → web petugas/admin/pasien → P31 (LLM hanya memilih fungsi)
```

### 6.1 Backend lengkap — keputusan sore 27 Nov 2026, pola MilkGraph

Satu monolit Python FastAPI `/api/v1` menjadi sumber kebenaran. Next.js hanya frontend. Bagian Drizzle/Auth.js di Q4 diganti PostgreSQL 16, SQLAlchemy, Alembic dan FastAPI JWT. Tim sudah memakai Python (Lampiran C, Lucky, Fatir), tidak memiliki dana, dan Lucky sedang bekerja sendiri. Go menambah bahasa baru. Repo Milkgraph-Back tidak terverifikasi publik (ls-remote gagal 27 Nov). Acuan pola adalah dokumen 03-ARCHITECTURE, 04-API-CONTRACT dan 05-INTEGRASI-FE-BE di frontend O2G-Main/Milkgraph, yang masih mock 14 halaman (`lib/demo.ts`, localStorage, `mock/*`). Backend MilkGraph (FastAPI, Neo4j, PostgreSQL, CP-SAT, SimPy, tool-calling) masih rencana per 29 Okt 2026.

| Prinsip MilkGraph | Penerapan KapanDok |
|---|---|
| Graph menyimpan fakta, solver mengambil keputusan, LLM menjelaskan | Model menghitung, kode aturan memutuskan, LLM memilih fungsi P31 dan menjelaskan. |
| Backend sumber kebenaran | Data domain mock dan state halaman pindah ke FastAPI + PostgreSQL. Next.js merender view-model. |
| Kontrak mengikuti tipe TS | Berlaku untuk 31 halaman + 5 modal. Field tambahan diperbolehkan, perubahan merusak memerlukan v2. |
| Read-only ke sistem pabrik | SIMRS read-only. Prediksi, jam datang, batal dan pesan tercatat di KapanDok. |
| Semua tulis tercatat | POST/PUT mengembalikan hasil dan log, audit append-only dan event SSE sesuai §8. |
| Jujur soal data | Nilai sintetis [simulasi], parameter belum divalidasi [asumsi]. |

Alur komponen: SIMRS read-only dan simulator React → adapter FastAPI → PostgreSQL → FastAPI REST + SSE → Next.js (`mock` / `api`). Monolit memuat model murni berversi, aturan deterministik dengan ambang dari tabel, outbox WA, dan fungsi asisten P31.

| Komponen | Teknologi dan tanggung jawab | Status |
|---|---|---|
| Frontend | Next.js App Router, TypeScript strict, Tailwind v4, shadcn/ui, lucide-react. Render 31 halaman + 5 modal. `NEXT_PUBLIC_API_URL` dan `NEXT_PUBLIC_DATA_MODE` di `.env.local`, mode mock untuk offline. | Fase 0 selesai |
| Styling | Token [08-DESIGN](docs/08-DESIGN.md) hasil ekspor, Plus Jakarta Sans via next/font. Biru #2F66E0, latar #F3F5F8 dan kartu putih. Desain hijau #0F5C55 superseded. | Mockup |
| Grafik | Recharts lewat chart shadcn, hanya P15. | Mockup |
| API | Python 3.12, FastAPI, Pydantic v2. REST, otorisasi, audit, SSE. | Belum |
| DB | PostgreSQL 16, SQLAlchemy/Alembic. User/peran, sesi, prediksi, kunjungan, pesan, tindak lanjut, keputusan, instruksi, ambang berversi, audit, notifikasi/konektor. `alembic upgrade head && python -m app.seed`. | Belum |
| Auth | FastAPI JWT dengan role/name, bcrypt atau argon2. Demo: `X-Demo-Role: petugas` atau `admin`, tanpa password. Live: Bearer JWT, header demo ditolak 400. Server menegakkan akses, admin membuat akun. | Belum |
| Model | numpy, scikit-learn, port Lampiran C untuk kuantil/conformal, durasi/no-show, SAA. | Skrip simulasi ada |
| Aturan | Fungsi Python murni: T-60, interval > 30 menit, perubahan ≥ 10 menit, slot 30 menit, jeda batal 5 menit. | Belum |
| WA | React simulator Day 1, target Meta Cloud API Fase 1 jika nomor uji ada. Outbox, webhook/status, respons tombol. | Simulator penuh dan WA asli belum |
| SIMRS | Adapter dummy REST/FHIR, vendor mitra konfidensial. | Belum |
| Travel | OSRM publik, durasi mobil dan saran berangkat, fallback simulasi. | Frontend sudah, backend belum |
| Asisten | Claude Sonnet 5.5 via Anthropic, versi dikunci, structured tool calling. Abstain tanpa template. Produksi tinjau UU PDP, transfer lintas negara dan perjanjian data. Cadangan open-weight on-prem. | Belum |
| Hosting | Asumsi awal Vercel + Railway/Render atau lokal. Dokploy mockup via Dockerfile + Nginx port 80, deploy manual tanpa env wajib. Jangan klaim gratis sebelum terbukti. | Dokploy mockup |
| Package manager | pnpm web, uv atau pip Python. | — |

**Yang tidak diadopsi:** Neo4j dan genealogi lot (relasi PostgreSQL cukup), CP-SAT (optimizer tetap SAA), SimPy (Lampiran C cukup sebagai simulasi/seed/eval), Go (satu bahasa backend Python).

| Langkah | Endpoint |
|---|---|
| Uji jadwal dan prediksi terhadap ambang/sinyal | `POST /plans/{sesi_id}/check` |
| Model 3 menghasilkan before → after | `POST /plans/{sesi_id}/solve` |
| Konfirmasi dokter atau koreksi M1–M3 menerbitkan instruksi/WA | `POST /plans/{sesi_id}/decision`, `GET /plans/{sesi_id}/instructions` |
| Catat konfirmasi atau balasan, keputusan ganda 409 | `POST /instructions/{id}/ack`, `POST /pesan/{id}/balasan` |
| Audit dan SSE `plan.decided` | `GET /audit`, `GET /events` |

- Prediksi tiap sinyal baru atau 5 menit sejak T-120. SAA 300 skenario, < 500 ms CPU. Model stateless, simpan `model_versi`, hasil sama untuk input sama. Kirim ulang hanya jika Δ ≥ 10 menit.
- Simpan pesan di outbox dulu, status antre → terkirim → dibaca → dibalas / gagal, diperbarui webhook atau simulator. Idempotency key `kunjungan_id + prediksi_id`.
- PostgreSQL/outbox cukup untuk demo dan pilot 1–2 poli. Tunda Redis/queue dan worker terpisah sampai beban membutuhkannya.
- Fixture-first: satu PR per perubahan kontrak, berisi tipe TS, §8, fixture dan test. GET fixture dulu, mode API harus identik dengan mock, lalu hidupkan model dan verifikasi skenario kanonik.

| Keputusan | Aturan |
|---|---|
| Jam mulai | Model 1 median + interval 90%. Lebar > 30 menit atau tanpa sinyal pada T-60 → konfirmasi dokter, selain itu median. |
| Durasi/no-show | Model 2 hanya input optimizer, tidak menampilkan prediksi no-show individual. |
| Jam datang | Model 3 SAA, tidak mendahului slot awal. Pembaruan jika perubahan absolut ≥ 10 menit. |
| Jadwal ulang | Tawari 3 slot, tanpa pilihan dalam 30 menit → Tindak lanjut. |
| Asisten | Validasi fungsi, argumen dan izin. Analisis memakai slot, Model 3 dan penanda pendaftaran, tanpa menilai medis. |
| Aksi asisten | Usulan menyebut perubahan dan dampak. Eksekusi hanya setelah pesan konfirmasi berikut, versi data sama dan belum 10 menit. Batal praktik/kirim massal > 5 diarahkan ke M2/M3. |

LLM hanya memilih fungsi dan merangkai penjelasan P31. Tabel dan struk dirender dari hasil fungsi. Teks WA dari template Meta dengan variabel terstruktur. Balasan teks bebas pasien diperlakukan sebagai data.

## 7. Model data (Fase 1+)

| Entitas | Field kunci | Relasi / sumber |
|---|---|---|
| Poli | id, nama | 1-n Dokter, admin |
| Dokter | id, nama, gelar, poli_id, no_wa, aktif | n-1 Poli, admin |
| JadwalPraktik | id, dokter_id, hari, jam_mulai, jam_selesai, kuota | n-1 Dokter, admin/SIMRS |
| SesiPraktik | id, jadwal_id, tanggal, jam_mulai_resmi, jam_mulai_aktual, status terjadwal/berjalan/terlambat/batal/selesai | n-1 Jadwal, harian |
| Prediksi | id, sesi_id, dibuat_pada, median, batas_bawah, batas_atas, alasan, sumber model/dokter/petugas, model_versi | n-1 Sesi, model |
| Sinyal | id, sesi_id, jenis operasi/visite/riwayat/konfirmasi, nilai_json, waktu | n-1 Sesi, SIMRS/WA |
| Pasien | id, nama, no_wa terenkripsi | 1-n Kunjungan, SIMRS |
| Kunjungan | id, sesi_id, pasien_id, kode_booking, no_antrean, jenis kontrol/baru, slot_awal, jam_datang, perkiraan_dipanggil, saran_berangkat, status terjadwal/hadir/jadwal_ulang/dilayani/tidak_datang | n-1 Sesi/Pasien, SIMRS + optimizer |
| Pesan | id, kunjungan_id atau dokter_id, template, variabel_json, wa_message_id, status antre/terkirim/dibaca/dibalas/gagal, balasan, waktu | n-1 Kunjungan/Dokter, sistem/webhook/simulator |
| TindakLanjut | id, kunjungan_id, alasan jadwal_ulang/belum_dibaca/gagal_kirim, status, ditangani_oleh | n-1 Kunjungan, otomatis |
| Pengguna | id, nama, email, hash_password, peran petugas/admin, aktif | Admin |
| UsulanAksi | id, pengguna_id, jenis jadwal_ulang/kirim_ulang, target_ids, perubahan_json, versi_data, status menunggu/dijalankan/dibatalkan/kedaluwarsa, dibuat_pada, dijalankan_pada | n-1 Pengguna, asisten |
| LogAktivitas | id, pengguna_id, sumber menu/asisten, aksi, objek, sebelum_json, sesudah_json, waktu | Disatukan ke AuditLog §8.1 |
| Pengaturan | ambang_lebar_rentang, ambang_ubah_jam, menit_tunggu_pilih_slot, bobot_menganggur, jam_kirim_awal, template_ids | Admin |

Fase 0 memakai subset sesi + antrean Rina di `docs/seed/mockup-data.json`.

## 8. API dan titik panggilan model

| Keputusan | Panggilan | Input | Hasil / aturan |
|---|---|---|---|
| Jam mulai | POST /predict/start | sesi_id, jam_resmi, penyebab, beban_tersisa_menit, kebiasaan_telat | median, lo90, hi90, alasan. Interval >30 → dokter, tanpa balasan 15 menit → petugas P11. |
| Jam datang | POST /optimize/arrivals | mulai {median, residual_sampel}, pasien [{no, jenis, slot_awal}], bobot_menganggur | [{no, jam_datang, perkiraan_dipanggil}], kirim jika berubah ≥10 menit. |
| Durasi/no-show | Di optimizer | jenis, riwayat_no_show | mean_durasi, p_no_show |

Setiap sinyal baru atau 5 menit sejak T-120. Ambang disimpan di Pengaturan dan versi di Prediksi. Evaluasi 1.000 hari sintetis, target cakupan 85–95%, MAE ≤15–16 menit (baseline 93,4% dan 16,0 menit), <500 ms CPU per sesi / 300 skenario.

### 8.1 Kontrak API /api/v1 — pola MilkGraph

Base URL `${API_URL}/api/v1`. JSON UTF-8, snake_case persis sesuai fixture dan tipe TS, tanpa pemetaan klien. GET payload langsung. Tulis POST/PUT umumnya `{ "result": <resource>, "log": <LogEntry> }`, dengan pengecualian eksplisit pada tabel. Field tambahan diperbolehkan, perubahan merusak pindah v2. `GET /meta` mengembalikan `schema_version: "1"` dan diperiksa FE saat start. Jam tampilan HH.MM WIB, tanggal D Mmm HH.MM, durasi Hj MMm, raw ISO 8601 +07:00. UI Indonesia tanpa em-dash.

Error `{"error":{"code":"VALIDATION","message":"...","field":"note"}}`. Kode: 400 BAD_REQUEST, 401 UNAUTHENTICATED, 403 FORBIDDEN (teks hak akses persis), 404 NOT_FOUND, 409 CONFLICT (keputusan/penyampaian ganda), 422 VALIDATION, 500 INTERNAL.

| Method | Path | Respons / body | Izin | Layar |
|---|---|---|---|---|
| GET | /snapshot | Fixture lengkap mockup web, mode demo | publik pada mode demo | paritas frontend M1 |
| GET | /meta | Meta {schema_version: "1", mode: demo atau live, date, now, horizon, snapshot_label} | publik | semua |
| GET | /session | Session {user, role, permissions} | semua peran | shell |
| GET | /roles | {roles, permissions} | semua | P19, RoleNote |
| GET | /sesi/hari-ini | SesiView[] | petugas, admin | P10 |
| GET | /sesi/{id} | SesiView {sesi, prediksi, antrean, pesan} | petugas, admin | P11 |
| POST | /predict/start | {sesi_id, jam_resmi, penyebab, beban_tersisa_menit, kebiasaan_telat} → {result: Prediksi, log} | petugas, admin, sistem | alur 2 |
| POST | /optimize/arrivals | {sesi_id, mulai: {median, residual_sampel}, pasien, bobot_menganggur} → {result: Kunjungan[], log} | petugas, admin, sistem | alur 3 |
| GET | /plans/{sesi_id} | PlanView {id, label, before: Kunjungan[], after: Kunjungan[], constraints, reasons} | petugas, admin | P11/P22 |
| POST | /plans/{sesi_id}/check | {limits?} → CheckResult {violations: {before, after}, holding_left, texts} | semua, pratinjau | P11/P20 |
| POST | /plans/{sesi_id}/solve | {limits?} → {result: PlanView, log} | petugas, admin | P11 |
| GET | /decisions | KeputusanRencana[] | petugas, admin | P11/P27 |
| POST | /plans/{sesi_id}/decision | {status: approved atau rejected, note} → {result: KeputusanRencana, log}. Rejected wajib note, kedua 409, approved menerbitkan instruksi + WA. | petugas, admin | M1–M3/P11 |
| GET | /plans/{sesi_id}/instructions | InstructionView[] | petugas, admin | P11/P12 |
| POST | /instructions/{id}/ack | {result: InstructionView, log}, kedua 409 | pemilik instruksi | P11 |
| GET | /kunjungan?kunjungan_id=&kode= | KunjunganView | pemegang kode | P3/P4 |
| POST | /kunjungan/{id}/jadwal-ulang | {slot_id} → {result: Kunjungan, log} | tamu, petugas | P5 |
| GET | /pesan?sesi_id=&status= | Pesan[] | petugas, admin | P14 |
| POST | /pesan/{id}/balasan | {tombol: hadir / jadwal_ulang / sesuai_prediksi / ubah_jam / batal} → {result: Pesan, log} | sistem, simulator | F18 |
| GET | /tindak-lanjut | TindakLanjut[] | petugas, admin | P12 |
| POST | /tindak-lanjut/{id}/selesai | {result: TindakLanjut, log} | petugas, admin | P12 |
| GET | /audit | Filter kind rencana/pesan/keputusan/instruksi → LogEntry[] terbaru dulu | petugas, admin | P27 |
| GET | /audit.csv | CSV UTF-8 BOM | admin | P27 |
| GET | /events | SSE: plan.decided, plan.solved, instruction.acked, pesan.terkirim, pesan.dibalas, snapshot.updated | semua | muat ulang resource terdampak |
| GET | /integrasi | DataSource[] {id, status, last_sync, latency_ms} | admin | P21 |
| POST | /integrasi/{id}/test | {ok, text, latency_ms} | admin | P21 |
| POST | /integrasi/{id}/sync | {result: DataSource, log: null}, event source.synced | admin | P21 |
| GET | /pengaturan | Pengaturan | admin | P20 |
| PUT | /pengaturan | {result: Pengaturan, log} | admin | P20 |
| POST | /demo/reset | {result: {ok: true}, log: null} | demo saja | P22 |

Entitas tambahan: **RencanaSesi** (plan_id, sesi_id, status, before_json, after_json, alasan), **KeputusanRencana** (plan_id, status approved/rejected, note, by, at, shift_id), **Instruksi** (id, plan_id, peran, teks, kunjungan_id, acked_by, acked_at), **AuditLog** (id, kind, title, detail, note, by, role, at, tone, append-only tanpa UPDATE/DELETE), **Notifikasi** (id, title, subtitle, source_id, tone, created_at). LogAktivitas lama disatukan ke AuditLog.

P31: `rekap_antrean`, `cari_pasien` (maks 5), `ringkas_sesi`, `analisis_jadwal_ulang` (3 slot, efek, penanda), `usulkan_jadwal_ulang` / `usulkan_kirim_ulang` (maks 5 penerima), `jalankan_usulan` (konfirmasi, versi sama, belum kedaluwarsa), `batalkan_aksi` (jeda 5 menit). Semua dicocokkan dengan izin. Eval deterministik: 40 percakapan berlabel, fungsi + argumen benar ≥95%, dan 10 uji prompt injection dengan 0 aksi tanpa konfirmasi.

## 9. Peta halaman (31 halaman + 5 modal)

Satu halaman, satu tugas. Dokter lewat WA/simulator.

| ID | Halaman | Rute | Akses | Tugas | Prioritas |
|---|---|---|---|---|---|
| P0 | Beranda | / | semua | Masuk dashboard/jadwal | Must presentasi |
| P1 | Cek jadwal | /jadwal | tamu | Dokter hari ini dan perkiraan mulai | Must |
| P2 | Detail jadwal | /jadwal/[dokter] | tamu | Jadwal 7 hari | Should |
| P3 | Kode booking | /cek | tamu | Cari jam datang tanpa link WA | Must |
| P4 | Jam datang saya | /k/[kode] | pemegang kode | Jam berangkat dan travel OSRM | Must |
| P5 | Slot pengganti | /k/[kode]/jadwal-ulang | tamu | Pilih 2–3 slot | Should |
| P6 | Privasi | /privasi | semua | Penggunaan data | Should |
| P7 | Masuk | /masuk | tamu | Login petugas/admin | Must |
| P8 | Lupa password | /lupa-password | tamu | Reset password | Could |
| P9 | Profil dan keamanan | /akun | petugas/admin | Ubah password | Could |
| P10 | Hari ini | /app | petugas/admin | Sesi yang butuh perhatian | Must |
| P11 | Detail sesi | /app/sesi/[id] | petugas/admin | Antrean dan pratinjau WA staf | Must |
| P12 | Tindak lanjut | /app/tindak-lanjut | petugas/admin | Jadwal ulang/belum merespons | Must |
| P13 | Pasien hari ini | /app/pasien | petugas/admin | Cari pasien | Should |
| P14 | Riwayat pesan | /app/pesan | petugas/admin | Audit dan ekspor CSV | Could |
| P15 | Laporan dampak | /admin/laporan | admin | Metrik waktu tunggu | Should |
| P16 | Dokter | /admin/dokter | admin | Daftar dokter | Should |
| P17 | Form dokter | /admin/dokter/baru, /admin/dokter/[id]/ubah | admin | Tambah/ubah dokter | Should |
| P18 | Poli dan jadwal | /admin/jadwal | admin | Jadwal mingguan | Should |
| P19 | Pengguna | /admin/pengguna | admin | Akun petugas | Should |
| P20 | Pengaturan | /admin/pengaturan | admin | Ambang/template | Should |
| P21 | Integrasi | /admin/integrasi | admin | Status, sinkron, error, uji SIMRS/WA | Could → Gelombang 1 |
| P22 | Mode demo | /admin/demo | admin | Putar sesi 30× | Should → Gelombang 1 |
| P23 | Tidak ditemukan | /404 | semua | Kembali ke halaman benar | Should |
| P24 | Galat server | /500 | semua | Coba lagi | Should |
| P25 | Akses ditolak | /403 | petugas | Jelaskan akses admin | Must |
| P26 | Bantuan pasien | /bantuan | tamu | Perubahan jam, lokasi, jadwal ulang | Should |
| P27 | Log aktivitas | /admin/log | admin | Audit perubahan | Could |
| P28 | Riwayat sesi | /app/riwayat | petugas/admin | Sesi sebelumnya | Should |
| P29 | Detail dokter | /admin/dokter/[id] | admin | Pola ketepatan dan jadwal | Should |
| P30 | Poli | /admin/poli | admin | Daftar poli | Should |
| P31 | Asisten petugas | /app/asisten | petugas/admin | Rekap, analisis dan aksi rutin | Should |

Modal M1 konfirmasi atas nama dokter, M2 ubah jam +15/+30/+60 atau manual dengan dampak, M3 batal dua langkah (P11), M4 tambah/ubah pengguna (P19), M5 tambah/ubah poli (P30).

Navigasi publik: RS, Cek jadwal, Kode booking, Bantuan, footer Privasi. Petugas: Hari ini, Asisten, Tindak lanjut (badge), Pasien, Riwayat. Admin: Laporan, Dokter, Poli, Jadwal praktik, Pengguna, Pengaturan, Mode demo. Akun di bawah sidebar: Profil dan keamanan, Keluar.

Gelombang 1 end-to-end: P22, P10, P11+M1–M3, P12, P4+P5, P1, P15, P20, P21, P31 setelah inti, P7+P25. Gelombang 2 untuk pilot sampai Apr 2027: P3, P26, P6, P16, P17, P29, P18, P30, P19+M4, P13, P28, P27, P14, P2, P8, P9, P23, P24. Gelombang 2 menyusul setelah Gelombang 1 berfungsi. Menu boleh dinonaktifkan dengan label “Segera” saat hackathon.

## 10. Fitur (lengkap)

| ID | Fitur | Prioritas / layar | Kriteria terima |
|---|---|---|---|
| F0 | Mockup statis | Must selesai, P10/P11/P1/P4/P15 | 5 layar dari seed, label simulasi, PNG 1440/390 px |
| F1 | Prediksi | Must, P10/P11 | Median/rentang, update dari sinyal, alasan biasa |
| F2 | Konfirmasi dokter WA | Must, alur 2 | 3 tombol, P11 mencatat <5 detik, simulator ubah state langsung |
| F3 | Optimasi | Must, P11 | Jam tiap pasien ≥ slot awal, perubahan <10 menit tidak dikirim |
| F4 | WA dua arah | Must, P4 | Jam datang/panggil/berangkat, Hadir/Jadwal ulang, status terbaca/terbalas |
| F5 | Dashboard/detail | Must, P10/P11 | Sesi prioritas di atas, status per pasien |
| F6 | Tindak lanjut | Must, P12 | Antrean otomatis, bisa ditandai selesai |
| F7 | Jadwal dan kode | Must, P1/P3/P4 | HP 360 px tanpa login, error kode jelas |
| F8 | Auth/peran | Must, P7/P25 | Petugas ditolak di /admin/* |
| F9 | Slot pengganti | Should, P5 | 3 slot, slot telah dipilih hilang |
| F10 | Laporan | Should, P15 | Tunggu, % >60, cakupan, MAE, respons per periode |
| F11 | CRUD admin | Should, P16–P20 | Validasi, ambang tersimpan dan berlaku |
| F12 | Mode demo | Should, P22 | Sesi 30×, WA nomor uji sebagai target, Day 1 simulator |
| F13 | Adapter agnostik | Should, P21 | API/FHIR dan dummy |
| F14 | Riwayat pesan/CSV | Could, P14 | Filter sesi/status |
| F15 | Pengingat H-1 | Could | Kirim malam sebelumnya |
| F16 | Teks besar | Could, P1/P4 | Kontrol untuk lansia |
| F17 | Asisten | Should, P31 | Rekap dari data, analisis 3 slot+efek+penanda, konfirmasi sebelum tulis, WA jeda 5 menit, tindak lanjut dan audit P27, 0 aksi tanpa konfirmasi, klaim berhasil dari fungsi |
| F18 | Simulator WA | Must Day 1, React + P11/P4 | Dua chat, tombol dokter dan pasien mengubah state, status antre/terkirim/dibaca/dibalas, label “Simulator — bukan WA asli” |
| F19 | Konektor SIMRS | Should bersama, P21 | FHIR empat resource, dua adapter dummy membuktikan swap, status/sinkron/error/uji |
| F20 | Travel OSRM | Should, P4 + preview staf | Durasi otomatis, cadangan 15 menit (10+5), fallback simulasi, error menghapus hasil lama, satu contoh kanonik |

## 11. Simulator WA, konektor, dan travel planner

### 11.1 Simulator WA (F18)

Komponen React chat dokter dan pasien, bubble, centang dan quick reply. Urutan: template prediksi → dokter menekan tombol → sumber Prediksi jadi dokter → optimizer hitung ulang → template pasien → Hadir/Jadwal ulang → status P11 dan tindak lanjut. Simulator berjalan di browser tanpa iframe/screenshot WA atau pesan keluar. Label simulator pada deck dan layar. Jangan menampilkan notifikasi HP seolah WA asli atau mengklaim SLA WA langsung.

### 11.2 Konektor SIMRS (F19)

Kontrak masuk Schedule, Slot, Appointment, Practitioner, dan event operasi/visite dengan sesi_id, jenis, nilai_json, waktu. Dummy pertama membaca seed, dummy kedua CSV/JSON datar dan mapper yang sama tanpa ubah inti. Tim mendokumentasikan field wajib/opsional, fallback riwayat + konfirmasi, REST datar untuk vendor tanpa FHIR, serta akses/kunci lewat PIC mitra. Validasi input dan signature webhook. Secret dalam .env: DATABASE_URL, WA_TOKEN, WA_PHONE_ID, WA_APP_SECRET, AUTH_SECRET, ANTHROPIC_API_KEY.

### 11.3 Travel planner (F20)

Berangkat = jam datang − durasi OSRM − 15 menit (10 parkir + 5 buffer). Sumber P4 adalah izin browser atau rumah simulasi. Pratinjau WA di POV petugas memakai titik alamat rumah terdaftar (simulasi), sesuai alur yang sudah diterapkan. Timeout/error menampilkan pesan dan menghapus estimasi lama. Sebelum Grand Final satukan angka di slide, screenshot dan naskah. Angka 6,7 km / 9 menit / 10.51 dan 12 km / 30 menit / 10.30 berasal dari run berbeda.

## 12. Keamanan, privasi, dan kepatuhan

Minimalkan data, enkripsi nomor WA, halaman publik hanya memuat kunjungan pemilik kode acak dan kedaluwarsa setelah hari praktik. Alasan medis dokter tidak dibuka ke pasien. Akses /admin/* khusus admin. P31 memakai hak akun, mengirim ID + ringkasan ke LLM tanpa nomor WA/NIK, merender nama langsung di web, memperlakukan balasan bebas sebagai data, dan mencatat aksi sumber asisten di audit. Patuhi UU PDP (UU 27/2022), izin mitra/etik dan PIC sebelum memakai data asli. Demo hanya simulasi. Jangan commit secret. F8 menutup halaman petugas/admin publik sebelum pilot.

## 13. Rencana build dan roadmap

Catatan repo per 27 Nov 2026 (remote `62d72ef`): T1–T10, T32, T36 selesai. P12 selesai sebagai layar/aksi lokal, T17 backend belum. T11–T31, T33–T35 dan alur inti 1–5 belum selesai. Belum ada ml/, PostgreSQL, auth, WA asli atau SIMRS. `docs/DEPLOY-DOKPLOY.md` mencatat deploy mockup manual, tanpa DB/API/env wajib.

| Fase | Isi | Kriteria |
|---|---|---|
| Fase 0 (target 15 Okt) | 5 layar, P31 statis, P0, P12 lokal, travel | Build/typecheck/lint, 17/17 test per 5 Nov |
| H-1 Day 1, 27 Nov 23.59 WIB | ums.id/LUARAND1UMSHIHACK26: video maks 2 menit, draft deck, Diagnostic Sheet 1 halaman A4 PDF 67 KB | Ketiganya terunggah, paket tidak diubah untuk build Fase 1 |
| Day 1, Sab 28 Nov | Mentor 09.30–09.45 standby 09.20, juri 13.40–13.47 standby 13.30, Zoom ums.id/DARINGD1-UMSHIHACK26 | Latihan demo 2× tanpa error, video cadangan |
| Fase 1 fondasi | T11 DB/seed dan T12 auth sesuai §6.1, T13 Model 1, T14 optimizer, T15 simulator → Meta bila ada nomor uji, T16 P10/P11, T17 P12, T18 P1/P3/P4, T30 M1–M3 | Alur 1–5 dummy, migrasi dan seed |
| Fase 2 lengkap | T19 P5, T20 P15, T21 admin, T22 P22 30×, T23 adapter/FHIR/P21, T31 P28/P27, T33–T35 asisten/eval | Sesi <3 menit, adapter mudah diganti |
| Fase 3 Grand Final | T25 data/izin mitra bila ada, latih ulang Model 1, latihan | Demo lulus 2× |
| Roadmap pasca Day 1 | B data anonim/adapter/baseline, C validasi Model 1–3 (≤15 menit, cakupan 90%), D pilot 1–2 poli (≥90% dikabari, ≥30% slot terisi), E evaluasi/Hak Cipta, F ≥1 RS siap uji | TKT 6 Apr 2027 |

Penilaian Day 1 (pengumuman 26 Nov): pagi 70% (Demand-Driven Fit 25%, Working Prototype 25%, Teknis/Regulasi/KI 10%, Hilirisasi/Biaya 10%), siang 30% (Coachability/eksekusi revisi 20%, Grand Final 10%). 18 dari 26 tim, diumumkan maks 3 hari kerja. Coachability paket H-1 bertanda [ISI SETELAH SESI PAGI], diisi sebelum 13.40.

Verifikasi web: `pnpm test`, `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm dlx knip`, cek halaman di browser. Saat folder tersedia, API/ML: `uv run pytest` dan `ruff check .`. Cari akar kegagalan dan ulangi sampai hijau, tanpa melemahkan atau melewati pemeriksaan, atau mengklaim selesai tanpa bukti.

Backend M0–M8: FastAPI/Pydantic/tipe TS/`/meta` → fixture dengan paritas mock/API → PostgreSQL + tulis/validasi/audit/SSE → aturan/golden test → dua adapter dummy → Model 1–3 sintetis → SAA <500 ms → P31 → konektor nyata read-only bila ada akses.

## 14. Di luar scope

- SIMRS, rekam medis, billing, klaim BPJS, telemedicine, aplikasi native, dan halaman web dokter.
- Chatbot pasien atau percakapan bebas di luar data KapanDok.
- LLM untuk menilai kondisi medis, menentukan prioritas klinis, atau bertindak tanpa konfirmasi.
- Data pasien nyata sebelum izin mitra.
- Perubahan angka skenario, halaman di luar PRD, push/deploy/kirim WA, dan pemotongan scope memerlukan izin sesuai [06-WORKFLOW](docs/06-WORKFLOW.md).

## 15. Pertanyaan terbuka

| ID | Pertanyaan | Asumsi sementara |
|---|---|---|
| P1 | Data anonim dan akses SIMRS? | Sintetis sampai izin |
| P2 | Batas penerima nomor uji dan verifikasi Meta? | Simulator Day 1, asumsi nomor uji cukup bila ada |
| P3 | Siapa hadir Day 1 dan apakah Lucky solo? | Cover menyebut Lucky Ramadhan, AI Engineer. Konfirmasi ke Hadi. |
| P4 | Poli pertama dan PIC mitra? | Belum terjawab (klinik #5) |
| P5 | Baseline per poli tersedia atau diukur bersama? | Belum terjawab (klinik #3) |
| P6 | Konfirmasi satu ketukan lewat kanal apa? | WA 3 tombol, ukur respons |
| P7 | Contoh travel kanonik? | Putuskan sebelum Grand Final (§11.3) |
| P8 | Hosting PostgreSQL zero-cost terverifikasi? | Dokploy tersedia untuk mockup, DB belum diputuskan |

## 16. Kamus istilah

MVP, North Star, ROI, GTM, SIMRS, rawat jalan/poli, visite, OK, no-show, interval prediksi 90%, conformal, SAA, HL7 FHIR, SATUSEHAT dan TKT merujuk PRD lama §3b. Simulator WA meniru kirim/terima di web tanpa pesan keluar. Adapter menerjemahkan SIMRS ke inti. Kontrak FHIR mendefinisikan Schedule, Slot, Appointment, Practitioner agar adapter dapat diganti.

## 17. Riwayat perubahan

| Tanggal | Perubahan |
|---|---|
| 2026-10-12 | PRD awal, P31 dan F17 |
| 2026-11-05 | Frontend klinik, travel OSRM oleh Lucky, 15 commit, HEAD ee17e52, deck mentoring HTML 5 slide |
| 2026-11-26 | Paket H-1 selesai, Diagnostic Sheet A4 satu halaman 67 KB dari dua halaman, deck 9 slide, naskah 115 detik |
| 2026-11-27 | Draf Full Spek, kompilasi PRD/proposal/arsitektur/Q1–Q5, biaya nol, target Grand Final |
| 2026-11-27 sore | §6.1 backend pola MilkGraph dan §8.1 kontrak v1. FastAPI sumber tunggal, Drizzle/Auth.js dibatalkan, Neo4j/CP-SAT/SimPy/Go tidak diadopsi. Milkgraph-Back belum terverifikasi. Prompt: PROMPT-CODING-AGENT-KapanDok-Backend.md. |

Berikutnya: ACC tim, kemudian pecah ke `docs/10-SIMULATOR-WA.md`, `docs/11-KONEKTOR-SIMRS.md`, `docs/12-MODEL-1-3.md`, `docs/13-DATA-AUTH.md`, dan `docs/14-TRAVEL-PLANNER.md` oleh Lucky, push oleh pemilik repo.
