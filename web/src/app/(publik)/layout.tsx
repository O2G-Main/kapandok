import { getSnapshot } from '@/lib/api/client';
import { PublicHeader } from '@/components/public-pages';
export default async function Layout({ children }: { children: React.ReactNode }) {
  const data = await getSnapshot(); return <main className="public-page"><PublicHeader rumahSakit={data.rumah_sakit} />{children}</main>; }
