import Link from 'next/link';

export const metadata = { title: 'Bantuan pasien' };

export default function Page() {
  return <section className="panel grid gap-4">
    <h1>Bantuan pasien</h1>
    <div>
      <h2>Kenapa jam saya berubah?</h2>
      <p>Jika jam mulai praktik berubah, jam datang Anda dapat diperbarui mengikuti antrean. Buka halaman jam datang sebelum berangkat.</p>
    </div>
    <div>
      <h2>Di mana lokasi poli saya?</h2>
      <p>Nama poli tercantum di halaman jam datang. Tunjukkan kode booking kepada petugas informasi rumah sakit untuk mendapat arahan.</p>
    </div>
    <div>
      <h2>Bagaimana cara memilih jadwal lain?</h2>
      <p>Buka halaman jam datang, lalu pilih Jadwal ulang. Pada demo, pilihan slot hanya bisa ditinjau.</p>
    </div>
    <Link className="button primary" href="/cek">Cek kode booking</Link>
  </section>;
}
