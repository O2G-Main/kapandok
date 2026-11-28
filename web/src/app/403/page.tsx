import Link from 'next/link';
export default function Page() {
  return <main className="public-page"><h1>Akses ditolak</h1><p>Halaman ini khusus admin rumah sakit.</p><Link className="button primary" href="/app/dashboard">Kembali ke dashboard</Link></main>;
}
