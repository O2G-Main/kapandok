import { notFound } from 'next/navigation';
import { getSnapshot } from '@/lib/api/client';
import { DoctorView } from '@/components/doctor-view';
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tampilan?: string }> }) {
  const { id: id } = await params;
  if (!(await getSnapshot()).sesi.some(s => s.id === id)) notFound();
  return <DoctorView id={id} phone startChat={(await searchParams).tampilan === 'wa'} />;
}
