# 04 — TODO: Progres Build

> AI wajib memperbarui file ini setiap status task berubah. ID sama dengan 03-ARCHITECTURE.

**Legenda:** ⬜ Todo · 🟦 In Progress · ✅ Done · ⛔ Blocked · ✂️ Dipotong (scope cut)

**Target:** Fase 0 sebelum **15 Okt 2026 23.59 WIB** (proposal) · Fase 1-2 selama pembekalan 26 Okt-4 Nov 2026 · Fase 3 saat hackathon · **Update terakhir:** 2026-11-05

## Task
| ID | Task | Pemilik | Prioritas | Status | Bukti verifikasi / Catatan |
|---|---|---|---|---|---|
| T1 | Scaffold web + token + font | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T2 | Data mockup + tipe TS | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T3 | Shell: sidebar + header publik + label "Data simulasi" | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T4 | P10 Hari ini | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T5 | P11 Detail sesi dr. Rina | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T6 | P1 Cek jadwal (mobile) | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T7 | P4 Jam datang `KD-4812` (mobile) | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T8 | P15 Laporan dampak | Codex | Should (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T9 | Script screenshot → `docs/mockup/*.png` | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T10 | Review konsistensi + checklist UI | Codex | Must (Fase 0) | ✅ | Build/test/typecheck/lint/Knip lulus; 23 cek browser, docs/mockup/verification.json |
| T11 | PostgreSQL 16 + SQLAlchemy + seed | — | Must | ✅ | Migrasi Alembic 0001–0004. Seed deterministik 190 sesi, 3.420 kunjungan, 105 slot pengganti, 2 akun sintetis. |
| T12 | Auth + peran + guard | — | Must | 🟦 | FastAPI memeriksa JWT/Argon2 dan peran. Pemilihan peran pada web lokal memakai header demo. |
| T13 | FastAPI Model 1 + eval | — | Must | ✅ | Evaluasi 1.000 hari sintetis: cakupan 92,8%, MAE 15,77 menit. |
| T14 | Optimizer jam datang | — | Must | ✅ | SAA 300 skenario pada CPU. Eval dan uji deterministik ada di api/ dan ml/. |
| T15 | WhatsApp Cloud API + webhook | — | Must | 🟦 | Outbox PostgreSQL, status dan balasan berjalan di simulator web. Kanal Meta menunggu akses mitra. |
| T16 | P10/P11 live | — | Must | ✅ | Mode API persisten menyinkronkan sesi di ruang petugas, portal dokter/pasien dan papan lobi melalui SSE. |
| T17 | P12 Tindak lanjut | — | Must | ✅ | Daftar dan penyelesaian tindak lanjut tersimpan di PostgreSQL. |
| T18 | P1/P3/P4 live | — | Must | ✅ | Jadwal publik dan kunjungan pemegang kode membaca proyeksi API. |
| T19 | P5 Slot pengganti | — | Must (demo) | ✅ | Pemilihan slot memindahkan kunjungan secara atomik. Dua pemesan slot yang sama menghasilkan satu konflik 409. |
| T20 | P15 Laporan live | — | Must (demo) | 🟦 | Laporan memiliki 30 hari observasi sintetis. Angka pembanding Lampiran C tetap tersendiri. |
| T21 | Admin: P20 Pengaturan (gelombang 1), P16-P19, P29, P30 (gelombang 2) | — | Should | 🟦 | Akun pengguna dan ambang memakai API. Pengelolaan master poli/dokter/jadwal di web masih lokal. |
| T22 | P22 Mode demo | — | Must (demo) | ⬜ | Gelombang 1, inti demo day |
| T23 | Adapter SIMRS dummy + kontrak FHIR + P21 Integrasi | — | Must (demo) | ✅ | Dua adapter baca-saja, fixture berbentuk FHIR dan CSV sintetis, menghasilkan 190 resource identik. P21 dapat menguji dan menyinkronkan keduanya. |
| T24 | P6, P23, P24 | — | Should | ⬜ | — |
| T25 | Hackathon: data mitra + latihan demo | — | Must | ⬜ | — |
| T26 | Pengingat H-1 (F15) | — | Could | ⬜ | Fitur kecil bernilai besar |
| T27 | Mode teks besar halaman pasien (F16) | — | Could | ⬜ | Fitur kecil bernilai besar |
| T28 | Salin kode booking / bagikan link jam datang ke keluarga | — | Could | ⬜ | Fitur kecil bernilai besar |
| T29 | Riwayat pesan + ekspor CSV (F14) | — | Could | ⬜ | — |
| T30 | Modal M1-M3 di P11 | — | Must | ⬜ | — |
| T31 | P28 Riwayat sesi + P27 Log aktivitas | — | Should | ⬜ | — |
| T32 | P31 Asisten petugas (mockup statis) | Claude | Should (Fase 0) | ✅ | typecheck/lint/test 11/build/knip lulus; 1440/768/375/360 tanpa overflow, target sentuh lulus, konsol bersih |
| T33 | Fungsi asisten baca + analisis + cek hak akses | — | Should | ⬜ | Gelombang 1 setelah alur inti |
| T34 | Usulan + jalankan + jeda batal WA + log | — | Should | ⬜ | Test tanpa konfirmasi → ditolak |
| T35 | Integrasi LLM + P31 live + eval 40 + 10 | — | Should | ⬜ | 0 aksi tanpa konfirmasi |
| T36 | P0 beranda demo + penyelarasan frontend Pantara/21st.dev | Codex | Must (presentasi) | ✅ | 11 test, build/typecheck/lint/Knip lulus; 58 cek browser, 15 PNG; lihat LAPORAN-DEMO-2026-11-05.md |

## Alur Inti Check
| Langkah | Status | Dicek |
|---|---|---|
| 1. Sinyal masuk (adapter) | ⬜ | — |
| 2. Prediksi + konfirmasi dokter | ⬜ | — |
| 3. Optimasi jam datang | ⬜ | — |
| 4. WA pasien + balasan tombol | ⬜ | — |
| 5. Dashboard + tindak lanjut | ⬜ | — |

## Halaman
> Dari 01-PRD §5. Fase 0: selesai = layar statis sesuai skenario + responsif + screenshot. Fase 1+: selesai = data nyata + semua state + responsif.

| # | Halaman | Prioritas | Status | Catatan |
|---|---|---|---|---|
| P1 | Cek jadwal dokter | Must | ⬜ | Fase 0 |
| P2 | Detail jadwal dokter | Should | ⬜ | — |
| P3 | Masukkan kode booking | Must | ✅ | Kode demo tervalidasi di frontend. |
| P4 | Jam datang saya | Must | ⬜ | Fase 0 |
| P5 | Pilih slot pengganti | Should | 🔄 | Tinjau pilihan simulasi tersedia; penyimpanan menunggu API. |
| P6 | Kebijakan privasi | Should | ✅ | Halaman privasi demo. |
| P7 | Masuk | Must | ⬜ | — |
| P8 | Lupa password | Could | ⬜ | — |
| P9 | Profil & keamanan | Could | ⬜ | — |
| P10 | Hari ini | Must | ⬜ | Fase 0 |
| P11 | Detail sesi | Must | ⬜ | Fase 0 |
| P12 | Tindak lanjut | Must | ✅ | Fase 0: halaman dan aksi lokal; backend T17 belum |
| P13 | Pasien hari ini | Should | 🔄 | Pencarian nama/kode dan tautan sesi dari antrean simulasi. |
| P14 | Riwayat pesan | Could | ⬜ | — |
| P15 | Laporan dampak | Should | ⬜ | Fase 0 |
| P16 | Dokter | Should | ⬜ | — |
| P17 | Form dokter | Should | ⬜ | — |
| P18 | Poli & jadwal praktik | Should | ⬜ | — |
| P19 | Pengguna | Should | ⬜ | — |
| P20 | Pengaturan sistem | Should | ⬜ | — |
| P21 | Integrasi | Could | 🔄 | Status fixture tersedia; uji koneksi dan log menunggu adapter. |
| P22 | Mode demo | Should | ⬜ | Mode 30× tersedia untuk timeline simulasi; alur API belum terhubung. |
| P23 | Tidak ditemukan | Should | ⬜ | — |
| P24 | Galat server | Should | ⬜ | — |
| P25 | Akses ditolak | Must | ⬜ | — |
| P26 | Bantuan pasien | Should | ✅ | Panduan perubahan jam, lokasi poli, dan jadwal ulang. |
| P27 | Log aktivitas | Could | ⬜ | — |
| P28 | Riwayat sesi | Should | ⬜ | — |
| P29 | Detail dokter | Should | ⬜ | — |
| P30 | Poli | Should | ⬜ | — |
| P31 | Asisten petugas | Should | ✅ | Demo interaktif dengan PromptBar, rekap, dan tinjauan usulan dari snapshot. Eksekusi lewat API di T33–T35. |
| M1-M5 | Modal (01-PRD §5d) | Must/Should | ⬜ | — |

## Scope Cut
| Fitur/task | Alasan dipotong | Tanggal |
|---|---|---|

## Log
| Tanggal | Ringkasan |
|---|---|
| 2026-10-12 | TODO dibuat |
| 2026-11-05 | Pengguna menetapkan Pantara sebagai referensi tambahan dan 21st.dev sebagai sumber komponen frontend; arahan dicatat di 09-MOCKUP-FASE0. Implementasi belum dimulai; status task tetap. |
| 2026-10-12 | Logo Plus Waktu dipasang di web; P31 Asisten petugas (mockup) + F17 ditambahkan atas permintaan pengguna |



## Revisi desain 12 Oktober 2026
Dashboard `/app/dashboard` ditambahkan sesuai permintaan pengguna. Sidebar klik mengubah lebar workspace, wordmark tersembunyi saat menciut. Acuan K-DASP dengan identitas biru. Enam halaman diuji pada 375/768/1440 px.

## Revisi navigasi dan Jadwal publik
- 🟦 Mockup halaman seluruh menu tanpa label Segera.
- 🟦 Jadwal publik responsif, menu berikon, filter poli dan booking.
- Validasi menyeluruh berjalan; task backend tetap berstatus semula.

## Persiapan presentasi 5 November 2026
- Target tetap frontend statis; tidak mengerjakan layanan model, database, auth, atau WhatsApp nyata.
- T36: beranda demo, navigasi dan panel konsisten dengan referensi Pantara; sumber komponen Aceternity/21st.dev dicatat.
- Commit lokal per kelompok perubahan atas izin pengguna; push menunggu review pengguna.

- Verifikasi T36 selesai: 58 cek browser pada 15 layar, screenshot diperbarui, konsol bersih. Preview http://127.0.0.1:3000. Peringatan keamanan Next.js dicatat untuk tindak lanjut sebelum publikasi.

## Improvement lokasi dan gerakan, 5 November 2026
- ✅ T37: animasi ringan beranda/dashboard/tombol dan estimasi berangkat di P4 dari lokasi atau durasi manual, atas permintaan pengguna. Angka seed tetap sebagai tampilan awal; hasil pribadi hanya state lokal.

- T37 diverifikasi: 14 test, build/typecheck/lint/Knip lulus; 60 cek browser, konsol bersih. Lokasi tidak menghitung durasi otomatis: durasi diambil pengguna dari Google Maps, lalu dipakai kalkulator lokal.

## Revisi referensi dan rute otomatis
- ✅ T38: komponen beranda AquaSeq/dashboard Pantara lebih dekat (Onest/Manrope, navigasi pil, kartu, motion blur/fade) serta rute OSRM otomatis dan pratinjau pesan perubahan jadwal. Menggantikan input menit manual T37, atas koreksi pengguna.

- Bukti T38: 17 test, lint/typecheck/build/Knip lulus; 60 cek browser dan 15 PNG; uji OSRM nyata dari browser berhasil 6,7 km/9 menit/berangkat 10.51. Peringatan keamanan Next.js tetap dicatat. Belum push.

## Pemisahan POV notifikasi pasien dan petugas
- ✅ T39: hapus pratinjau WhatsApp pada P4; tampilkan di notifikasi P11 milik petugas, memakai koordinat alamat rumah terdaftar (simulasi), bukan GPS petugas/pasien. Fungsi pasien lainnya tetap.

- T39: 17 test, build/typecheck/lint/Knip lulus; 61 cek browser. Bukti: p11-notifikasi-pasien.png dan p04-rute-otomatis.png.

## T40: interaksi pencarian, navigasi dan demo
- ✅ Fokus pencarian menyatu dengan wadah; scrollbar sidebar disembunyikan dengan kemampuan scroll dipertahankan.
- ✅ P12 frontend statis tersedia di /app/tindak-lanjut; semua pintu masuk diarahkan ke halaman tersebut. Tandai selesai/filter/atur ulang hanya state lokal; T17 backend tetap belum selesai.
- ✅ Mode demo kini punya visual POV petugas/WhatsApp dokter/pasien dan aksi konfirmasi/balas, bukan sekadar teks timeline. Tidak ada pengiriman nyata.

- T40: 17 test, build/typecheck/lint/Knip lulus; 67 cek browser pada 16 layar. Demo visual, fokus pencarian, scrollbar dan aksi P12 terverifikasi.

## T41: CI dan paket deploy statis
- ✅ Paket lokal: CI GitHub Actions, export Next.js, Dockerfile Nginx, petunjuk deploy manual Dokploy. Test 17, typecheck, lint, Knip, build 20 halaman dan actionlint lulus. Browser membuka rute inti. Uji image terblokir: Docker daemon lokal belum aktif. Workflow remote dan deploy belum diverifikasi karena belum ada commit/push atau deployment.

### Backend M0–M6

- M0 dimulai di branch lokal `feat/backend-m0-m6`. Fondasi FastAPI, CORS, metadata versi 1, OpenAPI dan model skenario awal tersedia.
- M1–M6 tetap terbuka. Kontrak fixture lengkap, paritas frontend, PostgreSQL, autentikasi, aturan, adapter, model dan alur simulator belum diverifikasi.

- M1 fixture lokal tersedia. GET §8.1 menggunakan snake_case dan frontend mode API membaca snapshot utuh dari FastAPI. PostgreSQL, tulis, autentikasi JWT dan event perubahan masuk M2.

- Penyempurnaan sidebar demo: menu bercabang untuk Ruang kerja dan Admin, dengan rute aktif dan navigasi keyboard pada desktop serta drawer.

- Dropdown pemilihan frontend memakai GlideSelect untuk filter poli petugas/publik, periode laporan, kecepatan demo, serta bidang poli dan peran pada formulir admin.

- Sidebar BranchedMenu mengikuti referensi gelap, garis SVG lengkung dan aksen rute aktif, dengan animasi lipat 300 ms dan gambar garis 400 ms. Target sentuh pada drawer memakai 44 px.

- Kontrol tersegmentasi untuk status pesan antrean dan jenis Tindak lanjut memakai adaptasi React Bits RubberSegment dengan Motion. Verifikasi browser mencakup klik, tombol panah, geser indikator, dan viewport 375/768/1440.

- M2 dimulai dari kontrak respons galat API dan uji 401, 403, 404, 422. Penyimpanan, autentikasi JWT, endpoint tulis, dan event perubahan masih terbuka.

## Revisi frontend Q1–Q12
Mode demo dan Asisten halaman penuh dihentikan. Pemilihan peran berada di /masuk dan asisten dibuka lewat tombol ruang kerja. Aksi lokal berlaku selama sesi frontend. Autentikasi dan penyimpanan server mengikuti M2.

Verifikasi lokal Q1–Q12: 19 tes unit, paritas delapan rute mock/API dan 66 pemeriksaan browser lulus. Perubahan jam di layar dokter ikut terlihat pada beranda, dashboard, dan detail sesi. Impor CSV dan pembatalan pesan diuji dalam sesi browser. Pengujian koneksi rumah sakit, kirim pesan eksternal, audit permanen, dan pemulihan sandi melalui server tetap menunggu M2.

Landing memakai komposisi Teal Treasury dengan ringkasan sesi, antrean, aktivitas, dan tautan pasien. Referensi gerak diperiksa menggunakan Reanimate lokal.

Ronde 2 frontend: kalender Indonesia di Riwayat, palet merek di landing, empat kartu Integrasi responsif, dan percakapan dokter/pasien di bingkai HP. Konfirmasi, penyesuaian jam, satu pengingat, dan eskalasi berjalan dalam sesi browser. Pengiriman WA, penjadwalan di latar belakang, dan penyimpanan permanen menunggu backend. Pemeriksaan dua mode: paritas delapan halaman, jam kanonik pulih setelah muat ulang, dan lebar kartu Integrasi 751/556/343 px pada viewport 1830/1440/375 px.

Ronde G1–G5: Riwayat dapat menelusuri tanggal arsip hingga hari ini. Chat di bingkai HP memiliki riwayat, balasan cepat di atas input, konfirmasi pembatalan dan pembaruan timeline. Uji browser pada port 3000 dan 3001 mencakup konfirmasi, tiga penyesuaian waktu, pembatalan, dan peralihan tanggal Riwayat. Seluruh aksi masih dalam sesi frontend.

Ronde H1–H3: `pnpm test:chat-footer` memeriksa opsi perubahan jam dalam satu ketukan, posisi footer setelah menggulir riwayat panjang, perubahan +30 menit hingga dashboard, dan pemulihan seed pada dokumen baru. Diuji pada kedua mode lokal dengan viewport 390 × 844 px.

Halaman presentasi `/pitch` memakai dashboard dan percakapan dalam sesi frontend yang sama. Verifikasi lokal mencakup alur Hadir hingga perhitungan berangkat dari lokasi contoh, perubahan +30 menit dan pemulihan, 19 tes unit, serta paritas delapan rute pada mode mock dan API. Perbandingan gerak hero tercatat di `.reanimate/teal-treasury/spec.md`.

Beranda publik dan /pitch memakai komponen landing yang sama. Beranda menyediakan navigasi pasien, demo dokter dan pasien, kalkulator perjalanan, permintaan demo, serta FAQ. Verifikasi lokal mencakup perbandingan Reanimate untuk lima elemen hero, alur Hadir sampai perhitungan lokasi, perubahan jadwal dan pemulihan, tes footer percakapan, serta paritas sembilan rute di kedua mode.

Beranda publik `/` kini mengikuti struktur Pantara dengan tiket kunjungan, lima bab dan demo rawat jalan. Halaman presentasi `/pitch` mempertahankan konsep Teal Treasury. Keduanya memakai alur dokter dan pasien dari sesi frontend yang sama. Pengukuran Reanimate untuk hero ada di `.reanimate/pantara/spec.md`. Verifikasi beranda mencakup navigasi HP dengan keyboard, pergantian langkah, jam pasien setelah dokter mengubah jadwal, dan preferensi pengurangan gerak.

Beranda kini menampilkan chat dokter, chat pasien, dan portal dengan penghitung rute saat pengunjung menelusuri Cara kerja. Tombol dashboard masuk langsung sebagai petugas dan footer memakai identitas KapanDok. Pada contoh lokasi Solo, hasil OSRM 6,7 km / 9 menit menghasilkan saran berangkat 10.51 untuk jam datang 11.15. Mode mock dan API juga diuji dengan waktu tempuh 20 menit dan saran berangkat 10.40.

Registry resmi React Bits terhubung melalui MCP shadcn. Pencarian dan pembacaan item `@react-bits/LatticeLoader-TS-TW` teruji. Portal pasien dan notifikasi petugas memakai pola orbitnya selama menunggu rute. Uji browser dengan respons rute terkontrol mencakup hasil berhasil, galat, serta tampilan statis untuk preferensi pengurangan gerak.

Ruang kerja petugas dan admin kini memakai menu Sesi praktik, Pasien, dan Tindak lanjut pasien. Tab arsip dan status pesan mempertahankan URL lama. Kartu dashboard membuka sesi sesuai filter, sedangkan jumlah pasien lintas poli ditampilkan sebagai ringkasan. Hitungan tindak lanjut memakai kunjungan unik yang masih terbuka. Uji `cd web && pnpm test:workspace` memeriksa keduanya pada tampilan 390 dan 1440 px di mode mock dan API fixture, termasuk perubahan 6 menjadi 5 tanpa mengubah status booking.

Filter poli dan status pada Sesi praktik kini terbuka di atas kartu, dengan opsi di dalam viewport pada ponsel. Scrollbar visual disembunyikan di seluruh web. Pemeriksaan browser pada lebar 390 dan 1.306 px mencakup sepuluh opsi filter dan gulir halaman lewat Page Down.

Halaman masuk menyediakan POV WhatsApp dan portal HP dokter/pasien. Portal dokter mengelompokkan keputusan, antrean, dan riwayat. Uji browser mencakup perubahan jam, waktu perjalanan, pembatalan dan pilihan slot pengganti.

Dari Cek jadwal dokter atau Sesi praktik, **Buka layar lobi** membuka papan jadwal poli di tab tersendiri. Layar menampilkan jam praktik, dokter, status dan jumlah pasien terjadwal. Perubahan dari tab sumber diteruskan selama sesi browser. Saat koneksi ke tab itu terputus, papan mempertahankan jadwal terakhir. Untuk menguji kedua mode lokal, jalankan `cd web && pnpm test:phone-demo && pnpm test:lobby`. Panggilan nomor antrean dan pembaruan antarperangkat memerlukan data operasional backend.

Video demo [KapanDok · Setengah jam](../demo-maskot-kapandok/kapandok-demo.mp4) berdurasi 56 detik. Maskot jam saku mengikuti perubahan praktik dr. Rina dari 10.15 ke 10.45, saran berangkat Ibu Sri ke 11.21, lalu pembaruan layar lobi. Takarir, musik dan proyek render tersedia di folder yang sama.

Portal HP dokter menampilkan kartu sesi, pasien pertama terjadwal, dan empat kartu antrean berikutnya. Daftar dapat dibuka hingga 22 nama pada sesi dr. Rina. Jam datang dan perkiraan dipanggil mengikuti perubahan jam praktik. Pembatalan menyembunyikan jadwal pasien. Uji `pnpm test:phone-demo` mencakup kedua mode pada lebar 375 px dengan data sintesis.

Di beranda, langkah konfirmasi dokter, keberangkatan, dan portal pasien pada bagian Cara kerja kini berupa ilustrasi berurutan yang diputar saat terlihat. Jam ilustrasi mengikuti contoh awal dan pilihan lokasi digambarkan tanpa mengakses lokasi perangkat. Pengunjung mencoba perubahan jadwal dan perhitungan rute di bagian Demo.

Ketiga ilustrasi Cara kerja kini memakai bingkai HP. Langkah konfirmasi dan keberangkatan memperlihatkan percakapan WhatsApp berurutan. Langkah portal memperlihatkan identitas kunjungan, rute contoh, dan saran berangkat di layar pasien. Ketiganya diputar otomatis saat digulir.

Topbar beranda dan halaman publik menyediakan satu tombol **Masuk** ke pilihan peran. Pasien dapat membuka formulir kode booking lewat **Cek jam datang saya** di halaman jadwal.

[Promo Mascot Screencast 1080p](../promo-kapandok-115/promo-kapandok.mp4) dan [rekaman layar cadangan 720p](../promo-kapandok-115/cadangan-kapandok.mp4) tersedia untuk pemutaran lokal. Keduanya 115 detik. Versi ini memakai narasi Indonesia dan Foley lokal sementara. Master audio ElevenLabs masih menunggu akses generasi. Treatment, poster, SRT dan sumber render ada di folder film.

[Revisi visual 1080p](../promo-kapandok-118/promo-gambar.mp4) dan [rekaman layar cadangan 720p](../promo-kapandok-118/cadangan-gambar.mp4) tersedia, masing-masing 118 detik. Cerita kembali ke Ibu Sri dan ditutup dengan slogan resmi. [Naskah](../promo-kapandok-118/TREATMENT.md) dan [SRT pratinjau](../promo-kapandok-118/takarir/pratinjau.srt) siap ditinjau. Kedua ekspor masih tanpa audio. Master dengan Finn dan Foley ElevenLabs tertunda karena antrean generasi gratis sibuk.

- [x] Demo mentoring lokal: dua snapshot Neo4j untuk dokter tertahan, panel dampak sesi dan pertanyaan petugas dengan bukti kunjungan bersama. Detail penyiapan dan hasil perbandingan ada di [panduan API](../api/README.md#penelusuran-dampak-dokter-tertahan-di-localhost).
- [x] Laporan mentoring lokal: ringkasan PostgreSQL berpasangan per periode/poli, evaluasi strategi sintesis terpisah, tautan contoh Neo4j ke tab dampak sesi.
