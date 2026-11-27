import { enterWorkspace } from '@/lib/enter-workspace';
import SpotlightCard from '@/components/ui/SpotlightCard';
import Link from 'next/link';

export default function Page() {
  return <main className="public-page role-page"><h1>Masuk ke KapanDok</h1><h2>Masuk ke ruang kerja</h2>
    <form action={enterWorkspace} className="role-cards">{[['petugas','Petugas poli','Pantau sesi praktik, antrean, dan respons pasien.'],['admin','Admin','Kelola layanan, pengguna, dan integrasi rumah sakit.']].map(([value,title,detail]) =>
      <SpotlightCard key={value} theme="light" spotlightColor="#2F66E0"><button name="role" value={value}><strong>{title}</strong><span>{detail}</span></button></SpotlightCard>)}</form>
    <h2>Coba dari HP</h2>
    <div className="role-cards">
      {[
        ['Dokter', 'Konfirmasi jam praktik lewat WhatsApp atau lihat antrean di portal dokter.', '/dokter/s-pd-rina?tampilan=wa'],
        ['Pasien', 'Konfirmasi kehadiran dan cek jam berangkat di portal pasien.', '/k/KD-4812?tampilan=wa'],
      ].map(([role, description, href]) => <SpotlightCard key={role} theme="light" spotlightColor="#2F66E0">
        <Link href={href}><strong>Coba sebagai {role.toLowerCase()}</strong><span>{description}</span></Link>
      </SpotlightCard>)}
    </div>
    <Link href="/jadwal">Cek jadwal dokter</Link></main>;
}
