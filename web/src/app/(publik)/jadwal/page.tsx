import { getSnapshot } from '@/lib/api/client';
import { PublicSchedule } from '@/components/public-pages';
export const metadata = { title: 'Jadwal dokter' };
export default async function Page() {
  const data = await getSnapshot(); return <PublicSchedule sesi={data.sesi} snapshot={data.snapshot} />; }
