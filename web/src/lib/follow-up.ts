'use client';

import type { Pasien } from './types';
import { persistent } from './api/demo';
import { useSessionField, useSnapshot, useWorkspace, useApiResource } from './api/resource';

export function useFollowUpQueue() {
  const { antrean_rina } = useSnapshot();
  const [source] = useSessionField('source', 'Data sintesis');
  const [done, setDone] = useSessionField<string[]>('followup-done', []);
  const {commit}=useWorkspace();
  const records=useApiResource<{status:string;alasan:string;sesi_id:string;kunjungan:Pasien}[]>('/tindak-lanjut');
  const active=(records.data ?? []).filter(r=>r.status==='baru');
  const seen = new Set(done);
  const open = source === 'Data sintesis' ? antrean_rina.filter(patient => {
    if (!['jadwal_ulang', 'terkirim'].includes(patient.status_pesan) || seen.has(patient.kode_booking)) return false;
    seen.add(patient.kode_booking);
    return true;
  }) : [];

  return {
    session: (code:string)=>active.find(r=>r.kunjungan.kode_booking===code)?.sesi_id ?? 's-pd-rina',
    total: persistent ? active.length : open.length,
    jadwal_ulang: persistent ? active.filter(r=>r.alasan==='jadwal_ulang').map(r=>r.kunjungan) : open.filter(patient => patient.status_pesan === 'jadwal_ulang'),
    terkirim: persistent ? active.filter(r=>r.alasan!=='jadwal_ulang').map(r=>r.kunjungan) : open.filter(patient => patient.status_pesan === 'terkirim'),
    complete: (code: string) => persistent ? commit('/tindak-lanjut/'+code+'/selesai',{}) : setDone(previous => previous.includes(code) ? previous : [...previous, code]),
    reset: () => setDone([]),
  };
}
