import { notFound } from 'next/navigation';
import { persistent, readApi } from '@/lib/api/demo';
import { getVisit, getSnapshot } from '@/lib/api/client';
import { PhoneFrame } from '@/components/phone-frame';
import { Reschedule } from '@/components/reschedule';

export const metadata = { title: 'Pilih jadwal pengganti' };

export default async function Page({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const data = await getSnapshot();
  const patient = await getVisit(kode);
  if (!patient) notFound();

  const slots = persistent ? (await readApi<{id:string;tanggal:string;jam:string}[]>('/kunjungan/'+encodeURIComponent(kode)+'/slot')).map(s=>({...s,hari:s.tanggal})) : data.asisten.analisis.slot;
  return <PhoneFrame><Reschedule code={kode} slots={slots} /></PhoneFrame>;
}
