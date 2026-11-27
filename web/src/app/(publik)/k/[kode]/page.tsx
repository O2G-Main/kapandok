import { notFound } from 'next/navigation';
import { getSnapshot } from '@/lib/api/client';
import { VisitPhone } from '@/components/phone-notifications';
import { Arrival } from '@/components/public-pages';
export const metadata = { title: 'Jam datang saya' };
export default async function Page({ params, searchParams }: { params: Promise<{ kode: string }>; searchParams: Promise<{ tampilan?: string }> }) {
  const data = await getSnapshot();
  const { kode } = await params;
  const pasien = data.antrean_rina.find(p => p.kode_booking === kode);
  if (!pasien) notFound();
  return <VisitPhone code={kode} startChat={(await searchParams).tampilan === 'wa'}><Arrival pasien={pasien} sesi={data.sesi[0]} /></VisitPhone>;
}
