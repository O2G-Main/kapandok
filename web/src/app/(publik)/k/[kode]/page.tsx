import { notFound } from 'next/navigation';
import { getVisit } from '@/lib/api/client';
import { VisitPhone } from '@/components/phone-notifications';
import { Arrival } from '@/components/public-pages';
export const metadata = { title: 'Jam datang saya' };
export default async function Page({ params, searchParams }: { params: Promise<{ kode: string }>; searchParams: Promise<{ tampilan?: string }> }) {
  const { kode } = await params;
  const view = await getVisit(kode);
  if (!view) notFound();
  return <VisitPhone code={kode} patientSessionId={view.sesi.id} startChat={(await searchParams).tampilan === 'wa'}><Arrival pasien={view.kunjungan} sesi={view.sesi} /></VisitPhone>;
}
