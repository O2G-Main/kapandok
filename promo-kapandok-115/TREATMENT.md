# KapanDok · Jam datang Ibu Sri

Film demo berbahasa Indonesia untuk juri UMS Health Innovation Hackathon dan pemutaran lokal melalui Zoom. Durasi 115 detik. Master 1920 × 1080, 30 fps.

## Arah

Tur per menu akan memisahkan petugas dan pasien. Kisah dari sisi Ibu Sri saja akan melewatkan keputusan dokter. Alur terpilih mengikuti satu prediksi dari meja poli menuju konfirmasi dokter, pesan pasien, daftar balasan, lalu penggantian slot. Hasil simulasi menutup film.

Antarmuka dibangun dari HTML, CSS, SVG dan fixture KapanDok. Kamera mendekat saat kursor memilih. Maskot jam biru bertepi piksel berpijak pada komponen, memandang perubahan, membawa pensil saat prediksi dan menginjak tombol dokter. Gerakan di dalam satu bab menyambungkan tindakan dan hasil. Hanya nomor bab 01–04 yang berada di luar UI. SRT Indonesia disediakan terpisah.

| Detik | Gambar dan aksi | Tata suara |
|---|---|---|
| 0–10 | Beranda dan tiket kunjungan Ibu Sri. Maskot menoleh ke jam berangkat. | Motif piano ringan membuka narasi. |
| 10–25 | Sesi dr. Rina, jadwal, prediksi dan rentang. Maskot berlari sepanjang baris dan mengangkat pensil. | Langkah piksel, ketukan keyboard. |
| 25–45 | Kamera berpindah ke HP dokter. Kursor memilih Sesuai prediksi, maskot mendarat di tombol. Balasan masuk. | Klik, bunyi balasan. |
| 45–70 | Pesan Sri dan kartu KD-4812. Sorot berangkat, tiba, dipanggil, lalu balasan Hadir. | Notifikasi masuk, klik lembut. |
| 70–90 | Kamera menuju detail sesi. Maskot mencentang terkirim, dibaca dan dibalas. | Tiga ketukan periksa. |
| 90–105 | Dokter membatalkan praktik, pasien menerima kartu untuk memilih slot. | Klik dan nada pemberitahuan. |
| 105–115 | Perbandingan rerata tunggu, lalu kamera mundur ke laporan dan identitas produk. | Musik mereda, kedua kualifikasi simulasi dan ucapan terima kasih terdengar. |

Narasi mengikuti naskah pengguna di narration.json. Rekaman cadangan mengambil seluruh alur dalam satu tab produk lokal menggunakan fixture. Pembatalan hanya berlaku dalam sesi browser itu.

## Render ulang

Jalankan `./build.sh` dari folder film. Renderer memakai instalasi Lemo-Opuscar di `~/lemo-opuscar` atau `LEMO_OPUSCAR_HOME`. FFmpeg, Node, dan Python 3 diperlukan. Semua WAV di `audio/` disimpan untuk render luring. `audio/SOURCE` mencatat asal suara yang terpasang.

Untuk mengganti seluruh stem dengan Bilqis dan Foley ElevenLabs, jalankan `python3 elevenlabs.py` dengan kredensial `ELEVENLABS_API_KEY` tersedia di lingkungan. Selanjutnya `./build.sh --mix-only` menggunakan render gambar di `work/`; gunakan `./build.sh` untuk checkout baru. Rekaman cadangan dapat diambil ulang dengan `node record.mjs` saat aplikasi mock berjalan di localhost:3000, lalu diberi audio dengan perintah build tersebut.
