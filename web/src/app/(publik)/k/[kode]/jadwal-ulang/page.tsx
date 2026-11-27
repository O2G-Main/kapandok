import { notFound } from 'next/navigation';
import { getSnapshot } from '@/lib/api/client';
import { PhoneFrame } from '@/components/phone-frame';
import { Reschedule } from '@/components/reschedule';

export const metadata = { title: 'Pilih jadwal pengganti' };

export default async function Page({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const data = await getSnapshot();
  const patient = data.antrean_rina.find(item => item.kode_booking === kode && kode === 'KD-4812');
  if (!patient) notFound();

  return <PhoneFrame><Reschedule code={kode} currentTime={patient.jam_datang} slots={data.asisten.analisis.slot} /></PhoneFrame>;
}
