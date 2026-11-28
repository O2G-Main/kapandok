# Frontend KapanDok di Dokploy

Frontend memakai server Next.js untuk rute kunjungan, sesi praktik, dan peran pengguna. Dockerfile menghasilkan server standalone di port 80. Mode mock memakai fixture bawaan. Petunjuk menjalankan demo persisten dengan FastAPI dan PostgreSQL tersedia di [README API](../api/README.md).

## GitHub Actions

Workflow `Frontend CI` menjalankan test, typecheck, lint, Knip, dan build. Langkah terakhir membuka halaman utama, detail sesi, kunjungan pasien, halaman masuk, dan satu rute 404 melalui server sementara di runner. Rilis di Dokploy bersifat manual.

## Dokploy (deploy manual)

1. Setelah perubahan ini di-review dan di-push dengan izin pemilik repo, buat Application dengan source GitHub `O2G-Main/kapandok`, branch `main`. Pastikan Dokploy punya izin membaca repository.
2. Build Type: `Dockerfile`; Dockerfile Path: `Dockerfile`; Docker Context Path: `.` (root repository); Docker Build Stage: kosong/default (`runner` merupakan tahap terakhir).
3. Domain: domain milik Anda, port container/domain `80`, HTTPS aktif. Mode mock berjalan dengan konfigurasi bawaan. Satu replika cukup untuk mockup.
4. Matikan `Auto Deploy` di Dokploy dan jangan pasang webhook repo. Sesudah workflow `Frontend CI / check` hijau untuk commit yang hendak dirilis, tekan `Deploy` manual di dashboard Dokploy. Pastikan revision yang ditampilkan adalah commit yang lulus CI. Jangan deploy branch `main` jika sudah ada push lebih baru yang belum diuji.
5. Verifikasi HTTPS: `/`, `/jadwal/`, `/app/`, `/app/sesi/s-pd-rina/`, `/k/KD-4812/`, `/admin/laporan/`; cek juga tautan internal, filter `?status=hadir`, dan rute tak dikenal menghasilkan 404. Jika rilis bermasalah, gunakan deployment sebelumnya/commit sebelumnya dari dashboard Dokploy sesuai kontrol versi yang tersedia.

Docker Desktop/daemon harus aktif untuk uji `docker build -t kapandok:local .` dan `docker run --rm -p 127.0.0.1:3101:80 kapandok:local`; tanpa itu file Docker belum diverifikasi sebagai image berjalan. Jangan kirim data pasien asli: halaman admin/petugas saat ini publik tanpa autentikasi.

Referensi Dokploy: https://docs.dokploy.com/docs/core/applications/build-type dan https://docs.dokploy.com/docs/core/auto-deploy.

Rilis publik menyertakan snapshot sintesis baca-saja. Dockerfile mengaktifkan NEXT_PUBLIC_READONLY_SNAPSHOT dan NEXT_PUBLIC_GRAPH_DEMO pada tahap build. Filter laporan menghitung rerata dari jumlah menit dan jumlah pengamatan per hari/poli. Kedua snapshot perubahan dr. Rina berasal dari proyeksi FastAPI atas Neo4j lokal. Server produksi hanya memerlukan container frontend.
