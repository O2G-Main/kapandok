# KapanDok · Ibu Sri harus berangkat jam berapa?

Demo promo untuk juri, horizontal 1920 × 1080, 30 fps, 118 detik. Master suara memakai Finn (ElevenLabs), ekspresif dengan tempo percakapan. Pertanyaan pada pembuka mendapat jawaban pada kartu kunjungan penutup. Grafik tetap diberi konteks lisan “Dalam skenario demo ini”.

| Detik | Gambar | Aksi |
|---|---|---|
| 0–13 | Beranda | Pertanyaan pembuka, tiket Ibu Sri dan antrean dua belas. |
| 13–30 | Sesi dr. Rina | Jadwal, sinyal operasi, prediksi dan rentang. |
| 30–43 | WhatsApp dokter | Satu ketukan Sesuai prediksi dan balasan konfirmasi. |
| 43–64 | WhatsApp pasien dan kartu kunjungan | Rincian berangkat, tiba dan dipanggil; Sri membalas Hadir. |
| 64–79 | Detail sesi | Terkirim, dibaca, dibalas, dan pasien yang perlu ditindaklanjuti. |
| 79–94 | Cabang pembatalan | Dokter membatalkan, pasien membuka pilihan slot. |
| 94–107 | Laporan | Perbandingan rerata tunggu dalam skenario demo. |
| 107–118 | Kartu awal Sri dan logo | Berangkat 10.51 lalu slogan resmi. |

UI dibangun dalam HTML, SVG dan CSS. Kursor pengguna mengarahkan perhatian, maskot jam menunjukkan aksi perangkat lunak. Klik dan notifikasi mengikuti perubahan UI. Slogan hanya muncul pada penutup; takarir disediakan sebagai berkas terpisah.

## Naskah narasi

**0:00–0:13**  
Jadwal dokter berubah. Ibu Sri harus berangkat jam berapa? Ia sudah punya nomor antrean, tapi masih perlu tahu kapan harus sampai di poli. Di sinilah KapanDok membantu.

**0:13–0:30**  
Di Poli Penyakit Dalam, dr. Rina Setyaningsih dijadwalkan praktik pukul sembilan sampai satu siang. Hari ini, operasinya berlangsung lebih lama. Dari informasi itu, KapanDok memperkirakan praktik baru bisa dimulai pukul sepuluh lima belas.

**0:30–0:43**  
Perkiraan itu masuk ke WhatsApp dokter. Dokter Rina membacanya, lalu mengetuk ‘Sesuai prediksi’. Satu ketukan, dan petugas sudah mendapat kepastian jam mulai praktik.

**0:43–1:04**  
Sekarang kita lihat pesan yang diterima Ibu Sri, pasien antrean dua belas. Ia disarankan berangkat pukul sepuluh lima puluh satu, tiba di poli sebelas lima belas, dan diperkirakan dipanggil sebelas tiga puluh. Waktunya cocok. Ibu Sri membalas ‘Hadir’ langsung di WhatsApp.

**1:04–1:19**  
Di layar petugas, balasan Ibu Sri langsung terlihat. Petugas juga bisa membedakan pasien yang pesannya baru terkirim, yang sudah membaca, dan yang meminta jadwal ulang. Dari sini terlihat siapa yang masih perlu dihubungi.

**1:19–1:34**  
Bagaimana kalau dokter akhirnya harus membatalkan praktik? Begitu pembatalan dikonfirmasi, pasien mendapat pemberitahuan. Dari pesan yang sama, pasien bisa membuka pilihan jadwal pengganti dan memilih waktu yang sesuai.

**1:34–1:47**  
Dalam skenario demo ini, rerata waktu tunggu pasien turun dari tiga puluh lima koma lima menit menjadi enam belas koma delapan menit.

**1:47–1:58**  
Jadi, untuk kunjungan Ibu Sri tadi, jawabannya jelas. Berangkat pukul sepuluh lima puluh satu. KapanDok. Jam datang yang pas, tanpa antre lama.

## Produksi

Naskah lengkap ada di narration.json. Jalankan ./build.sh --picture-only untuk merender gambar. Jalankan node record.mjs untuk merekam aplikasi lokal satu pengambilan. Gunakan python3 elevenlabs.py --test untuk membuat uji adegan pasien. Setelah ketiga jam lolos pemeriksaan pelafalan, jalankan python3 elevenlabs.py untuk membuat stem lainnya. Dengan delapan VO dan empat Foley tersedia, ./build.sh --mix-only mengekspor kedua master. Cocokkan waktu klik dan sorotan dengan ucapan Finn sebelum menyatakan master final.
