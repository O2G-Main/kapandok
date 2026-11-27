import Link from 'next/link';
export default function Page() {
  return <main className="public-page"><h1>Pemulihan sandi</h1><p>Ruang kerja saat ini menggunakan pilihan peran tanpa sandi. Untuk bantuan akun rumah sakit, hubungi admin.</p><Link className="button primary" href="/masuk">Pilih peran</Link></main>;
}
