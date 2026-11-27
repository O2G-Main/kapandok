import { notFound } from 'next/navigation';
import { getSnapshot } from '@/lib/api/client';
import { PhoneFrame } from '@/components/phone-frame';
import { Arrival } from '@/components/public-pages';
export const metadata = { title: 'Jam datang saya' };
export default async function Page({ params }: { params: Promise<{ kode: string }> }) {
  const data = await getSnapshot();
  const { kode } = await params;
  if (kode !== 'KD-4812') notFound();
  const pasien = data.antrean_rina.find(p => p.kode_booking === kode)!;
  return <PhoneFrame><Arrival pasien={pasien} sesi={data.sesi[0]} /></PhoneFrame>;
}
