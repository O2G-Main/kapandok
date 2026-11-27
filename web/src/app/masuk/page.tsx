import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import SpotlightCard from '@/components/ui/SpotlightCard';
import Link from 'next/link';

export default function Page() {
  async function enter(form: FormData) {
    'use server';
    const role = form.get('role') === 'admin' ? 'admin' : 'petugas';
    (await cookies()).set('kapandok_peran', role, { httpOnly: true, sameSite: 'lax', path: '/' });
    redirect('/app/dashboard');
  }
  return <main className="public-page"><h1>Masuk ke KapanDok</h1><p>Pilih ruang kerja Anda.</p>
    <form action={enter} className="role-cards">{[['petugas','Petugas poli','Pantau sesi praktik, antrean, dan respons pasien.'],['admin','Admin','Kelola layanan, pengguna, dan integrasi rumah sakit.']].map(([value,title,detail]) =>
      <SpotlightCard key={value} theme="light" spotlightColor="#2F66E0"><button name="role" value={value} className="panel"><strong>{title}</strong><span>{detail}</span></button></SpotlightCard>)}</form>
    <Link href="/jadwal">Kembali ke jadwal dokter</Link></main>;
}
