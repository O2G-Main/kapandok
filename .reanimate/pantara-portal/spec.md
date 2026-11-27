Target: https://pantara.hadooyy.my.id/ · transisi Cara kerja dan komposisi footer.
Destination: beranda KapanDok di web/, rute /.
Fidelity: mixed. Peralihan bab menggunakan gerak Pantara. Isi interaktif memakai chat, portal pasien, petunjuk berangkat, dan identitas KapanDok.

Gunakan rekaman referensi yang ada di ../pantara/ref-steps. Saat bab berganti, konten masuk dari y 40 px, opasitas 0 dan blur 4 px. Opasitas dan blur selesai dalam 800 ms, translasi dalam 1200 ms, easing (.22,1,.36,1). Di layar kecil dan saat pengurangan gerak aktif, langkah disusun vertikal. Footer referensi terdiri atas ajakan produk, dua kelompok navigasi, simbol dan wordmark selebar kontainer, lalu baris identitas.

## Pemeriksaan
Dua rekaman 1280 × 800, 12 fps, memakai loncatan gulir yang sama dari akhir langkah 2 ke awal langkah 3 relatif terhadap jumlah langkah. Pengukuran perubahannya mengambil sampel computed opacity di browser. Pada Pantara artikel mencapai opasitas 50% di 716,7 ms dan 100% di 1300 ms. Pada KapanDok 666,7 ms dan 1250 ms, selisih 50 ms. Lihat ref/track.json dan home-2/track.json di folder bukti lokal.

Pembandingan visual menyeluruh mendeteksi aktivitas yang berlainan dalam area isi. Perbedaan piksel rata-rata 9,47% pada 28 pasangan frame dengan offset 3; durasi aktivitas seluruh frame berbeda 0,25 detik. Di beranda KapanDok langkah 3 memunculkan percakapan dokter dengan balasan cepat. Footer memakai CTA produk, navigasi, simbol dan wordmark asli KapanDok.
