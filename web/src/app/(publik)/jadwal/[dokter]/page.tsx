import { notFound } from 'next/navigation';
import { getSnapshot } from '@/lib/api/client';
import { DoctorView } from '@/components/doctor-view';
export default async function Page({ params }: { params: Promise<{ dokter: string }> }) {
  const { dokter: id } = await params;
  if (!(await getSnapshot()).sesi.some(s => s.id === id)) notFound();
  return <DoctorView id={id}  />;
}
