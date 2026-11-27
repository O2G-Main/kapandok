import { enterWorkspace } from '@/lib/enter-workspace';
import SpotlightCard from '@/components/ui/SpotlightCard';
import Link from 'next/link';

export default function Page() {
  return <main className="public-page role-page"><h1>Masuk ke KapanDok</h1><p>Pilih ruang kerja Anda.</p>
    <form action={enterWorkspace} className="role-cards">{[['petugas','Petugas poli','Pantau sesi praktik, antrean, dan respons pasien.'],['admin','Admin','Kelola layanan, pengguna, dan integrasi rumah sakit.']].map(([value,title,detail]) =>
      <SpotlightCard key={value} theme="light" spotlightColor="#2F66E0"><button name="role" value={value}><strong>{title}</strong><span>{detail}</span></button></SpotlightCard>)}</form>
    <Link href="/jadwal">Kembali ke jadwal dokter</Link></main>;
}
