export const metadata = { title: 'Kebijakan privasi demo' };

export default function Page() {
  return <section className="panel grid gap-4">
    <h1>Kebijakan privasi demo</h1>
    <div>
      <h2>Data yang ditampilkan</h2>
      <p>Jadwal, pasien, dan pesan dalam demo menggunakan data simulasi. Gunakan kode booking contoh KD-4812.</p>
    </div>
    <div>
      <h2>Perkiraan perjalanan</h2>
      <p>Jika Anda mengizinkan browser membaca lokasi, fitur perjalanan memakai koordinat awal dan tujuan untuk meminta estimasi rute ke OSRM. Anda juga bisa memakai lokasi simulasi.</p>
    </div>
  </section>;
}
