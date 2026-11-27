Target: https://pantara.hadooyy.my.id/ (hero, transisi antarbagian dan pemicu gerak landing).
Destination: web/ rute / untuk beranda KapanDok.
Fidelity: motion-faithful, mengikuti pemicu dan urutan Pantara dengan materi jadwal KapanDok.

## Gerak dan pemicu yang diamati pada sumber

Browser Brave/Chromium, capture Reanimate, jam virtual 12 fps, viewport 1280 × 800. Sumber aturan pembanding adalah computed styles, timeline CSS dan perubahan DOM pada URL publik tersebut.

| Elemen | Pemicu | Gerak dan durasi sumber |
|---|---|---|
| Intro merek pada pembukaan pertama | Load | Latar gelap memenuhi viewport. Goresan simbol muncul pada 100–850 ms, titik naik dari y −46 px / skala 0,6 menjadi 1 pada 760–1280 ms. Simbol naik 24 px sambil menghilang selama 500 ms pada t 1150 ms. Batas bawah tirai bergerak ke atas dari t 1250 hingga 2150 ms, easing cubic-bezier(.76,0,.24,1). |
| Objek hero di tengah | Idle | Goyangan alternate bergeser y −6 → +6 px dan rotasi −4° → −2,5° dalam 9 detik, ease-in-out. Judul tidak diberi stagger ketika load. |
| Parallax | Pointer presisi | Kartu bergeser sampai 12 px dengan rotasi hingga 3°. Judul bergeser berlawanan sampai 6 px horizontal / 4 px vertikal, tanda kurung sampai 16 px horizontal / 10 px vertikal. Pelicinan sumber memakai interpolasi 0,06 per frame. |
| Panggung hero | Scroll | Tinggi dokumen hero 340vh; stage sticky 100dvh. Progres p terjepit 0..1, diukur dari jarak gulir dalam hero dibagi (tinggi hero − tinggi viewport). Pada .04–.30, smoothstep menggerakkan skala 1→1,45, opasitas 1→0 dan blur 0→6 px. Judul atas/bawah memisah ±9vh. |
| Fokus pada penjelasan | Scroll dalam hero | Orb muncul pada p .10–.32, skalanya .08→1. Penjelasan menjadi jelas pada .22–.32 dengan pergeseran y16 px dan deblur 8 px; baris kecil menyusul tiap .045 progres. Pada .80–.98 orb membesar hingga 4,2× dan teks menghilang. |
| Tentang | Scroll | Tiga fase dalam stage 300vh, pergantian tiap 1/3 progres, pudar/blur 900 ms, gerak y36 px selama 1300 ms. Kartu latar bergerak dari tengah ke pinggir. |
| Cara kerja | Scroll | Lima fase dalam 520vh. Langkah berikutnya masuk dengan y40 px selama 1200 ms dan blur 4px menjadi 0 selama 800 ms. Easing transisi cubic-bezier(.22,1,.36,1). |
| Prinsip, tujuan | Scroll | Panel prinsip naik 80 px dari skala .96; daftar prinsip naik 28 px dan menangkap fokus bertahap. Kartu kolase tujuan yang aktif membesar ke 1,04 selama 900 ms. |
| Header dan navigasi bab | Scroll/chapter | Dipasang fixed. Pergantian warna mengikuti bab yang melintasi y36 px; transisi warna dan panjang titik aktif 300 ms. Rail disembunyikan pada lebar ≤1023 px. |
| Pengunjung yang mengurangi gerak | prefers-reduced-motion | Desktop dan HP menghentikan gelombang idle dan memakai panggung statis tanpa data-live. Semua fase bisa dibaca dengan gulir biasa; intro tidak tampil. |

## Bukti dan metode

- `ref-intro/` merekam kunjungan awal selama 3,2 detik. `ref-hero-scroll/` merekam 20 langkah roda gulir menuju 1120 px setelah memberi waktu 3,5 detik agar tirai selesai. Berkas sheet.jpg mencakup semua frame masing-masing. Set tambahan `ref-load/` dan `ref-scroll/` sengaja menunjukkan bahwa overlay masih menutupi hero pada awal kunjungan.
- `viewports.json` mencatat empat kondisi aktual pada 1280 × 800 dan 390 × 844 dengan gerak normal serta berkurang. Dalam gerak normal panggung hero setinggi 800/844 px, hero keseluruhan 2720/2870 px, dan kartu memiliki animasi alternate 9 detik. Dalam mode gerak berkurang hero mengalir bersama halaman dan computed animation kartu bernilai none.
- `ref-hero-scroll/progress.json` mencatat opasitas dan transform pada 22 posisi gulir ternormalisasi. Perbandingan memakai progres, sebab smoothing input pada browser dapat menyebabkan delta waktu roda gulir berbeda pada jarak yang sama.
- `ref-steps/` merekam 30 frame selama pergantian langkah pertama ke kedua. Opasitas artikel kedua berubah dari 0 pada y5743 menjadi 0,543 pada y5877 dan 1 pada y6019. Setelah teks terbaca, translasi masih melambat dari 0,67 px menuju 0 px. Ini membedakan durasi gerak spasial dan pudar pada bagian cara kerja.

## Hasil pengukuran beranda KapanDok

Pembanding adalah `http://localhost:3000/`, mode mock, dengan materi tiket kunjungan dan ilustrasi ruang poli. Kunjungan pertama, viewport, renderer, pemicu dan laju capture sama dengan referensi.

- Pada 22 posisi ternormalisasi dalam jarak gulir aktif 1.920 px di desktop, selisih absolut terbesar opasitas hero 0,000045, skala hero 0,000020, opasitas orb 0,000056, skala orb 0,000050 dan opasitas penjelasan 0,000083. Pada p=0,90 kedua orb berskala 2,86557 dan opasitas penjelasan keduanya 0,242112. Pada p=1 kedua orb berskala 4,2 dan penjelasan hilang.
- Reanimate membandingkan 26 pasangan frame @12 fps tanpa menggeser waktu. Durasi aktivitas gerak terukur pada keduanya 1,08 detik. Awal dan akhir aktivitas beranda maju 0,167 detik, puncaknya maju 0,25 detik dari Pantara. Selisih itu melampaui toleransi waktu 0,08 detik. Trace mencatat wheel yang sama menghasilkan y294 versus y560 pada 500 ms dan y751 versus y1120 pada 1000 ms. KapanDok memakai gulir browser langsung. Selisih piksel penuh rata-rata 70,36% dengan ilustrasi, warna dan tipografi produk yang berbeda.
- Pada 1280 × 800 dan 390 × 844, stage hero KapanDok setinggi viewport dan sticky dalam pengaturan gerak normal. Saat preferensi reduce aktif, stage menjadi relative, tiket tidak bertransformasi, dan intro tersembunyi pada kedua ukuran.
- Bukti lokal tersimpan di `home-scroll/frames/`, `home-scroll/sheet.jpg`, `home-scroll/progress.json`, `home-scroll/viewports.json`, dan `compare/report.md`. Cakupan perbandingan per frame adalah transisi hero saat gulir.
- Pemeriksaan gerak diam versi awal menemukan tiket berada di y6 px dan −2,5° pada seluruh lima sampel antara 0,84 s dan 3,29 s. Nilai ini mengarahkan perbaikan ke konfigurasi animasi pertama kali saat mount.
- Setelah perbaikan kondisi awal animasi, enam pengukuran Chromium pada gerak normal memperlihatkan pergeseran tiket dari y −5,98 menjadi −2,38 px. Dengan pengurangan gerak aktif, keenam sampel tetap di y 0 px dan rotasi 0°. Bukti ada di `home-scroll/idle.json`.
