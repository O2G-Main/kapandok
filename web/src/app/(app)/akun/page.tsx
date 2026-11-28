import Link from 'next/link';
import { currentRole } from '@/lib/role';
export default async function Page() {
  const admin = await currentRole() === 'admin';
  return <section className="panel"><h1>Profil dan keamanan</h1><p>{admin ? 'Wulan Sari · Admin RS' : 'Rahmat Hidayat · Petugas poli'}</p><Link className="button secondary" href="/masuk">Ganti peran</Link> <Link href="/lupa-password">Pemulihan sandi</Link></section>;
}
