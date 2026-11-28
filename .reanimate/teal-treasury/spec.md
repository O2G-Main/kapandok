Target: https://kedhar-components.pages.dev/#teal-treasury-landing, halaman dan gerak hero, benefits, features, calculator, FAQ.
Destination: web/ rute /pitch.
Fidelity: motion-faithful. Salin urutan dan pemicu, gunakan konten dan warna KapanDok.
Load: split heading rises 118%, rotates 3deg to neutral, 1.15s duration, 55ms stagger. Copy and buttons lift 18px for .9s with 80ms stagger. Device rises 140px for 1.3s. Floating notice slides 70px from right for 1.1s. Ease-out throughout.
Scroll: benefits count up once in sequence; other sections lift and fade on entry. Sticky feature card tracks three equal scroll intervals, crossfades text and advances progress. Calculator responds immediately; FAQ expands vertically. Reduced motion: final hero and metrics, static articles, instant replies.

## Verifikasi hero

Dua halaman direkam pada viewport 1280 × 800, 20 fps selama 2,4 detik,
dengan jam virtual, 49 frame gambar dan 144 sampel properti. Referensi
ada di ref-hero/, hasil terakhir di clone-3/. Rekaman disimpan lokal.

| Elemen | Properti | Referensi mencapai 50% (ms) | KapanDok mencapai 50% (ms) | Rerata selisih absolut sepanjang lintasan |
|---|---|---:|---:|---:|
| Kata pertama | Perpindahan vertikal dinormalisasi | 166,7 | 200,0 | 2,08% |
| Subjudul | Opasitas | 650,0 | 633,3 | 0,91% |
| Tombol | Opasitas | 733,3 | 716,7 | 0,90% |
| Dashboard | Opasitas | 933,3 | 983,3 | 1,60% |
| Notifikasi mengambang | Opasitas | 1.316,7 | 1.350,0 | 1,60% |

Pada ambang 1% dan 99%, selisih waktu terbesar dari kelima lintasan adalah
50 ms. Perbandingan gambar penuh tanpa menyelaraskan ulang waktu menghasilkan
12,11% piksel berbeda. Jendela aktivitas visual mulai 150 ms lebih awal dan
selesai pada frame yang sama. Frame pertama KapanDok memuat tampilan pemuatan
Next.js. Judul dan isi memakai panjang teks yang berbeda dari referensi.

Counter, header dan kartu yang menempel, perpindahan tiga artikel, kalkulator,
accordion dan alur pasien diuji secara interaktif di browser. Gerak bagian
setelah hero belum diukur frame demi frame terhadap referensi. Pada desktop
1280 × 800, bagian cara kerja mempertahankan posisi kartu pada 70 px dari
atas viewport untuk ketiga langkah. Dalam preferensi gerak berkurang,
artikel ditampilkan berurutan dan nilai akhir ditampilkan langsung.

## Beranda publik

Target: Teal Treasury, terutama urutan judul, deskripsi, tombol, dashboard, lalu notifikasi.
Destination: web/ rute / dengan konten dan demo yang juga digunakan /pitch.
Fidelity: motion-faithful. Gunakan rekaman ref-hero dengan viewport 1280 × 800, 20 fps dan jam virtual 2,4 detik. Pertahankan akses pasien ke jadwal, kode booking, bantuan dan ruang petugas.

Rekaman beranda (`home/`) dan laporan (`home-compare/report.md`) menggunakan 49 frame tanpa offset. Selisih waktu di ambang 1% dan 99% mencapai maksimum 50 ms untuk lima elemen hero. Galat rerata lintasan adalah 2,08% untuk kata pertama, 0,91% untuk deskripsi, 0,90% untuk CTA, dan 1,60% masing-masing untuk dashboard dan notifikasi. Pada gambar layar penuh, 11,84% piksel berbeda. Aktivitas terlihat 150 ms lebih awal pada beranda dan berakhir pada frame yang sama. Animasi setelah hero diperiksa melalui interaksi browser.
