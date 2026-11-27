'use client';

import { useSessionField, useSnapshot } from './api/resource';

export function useFollowUpQueue() {
  const { antrean_rina } = useSnapshot();
  const [source] = useSessionField('source', 'Data sintesis');
  const [done, setDone] = useSessionField<string[]>('followup-done', []);
  const seen = new Set(done);
  const open = source === 'Data sintesis' ? antrean_rina.filter(patient => {
    if (!['jadwal_ulang', 'terkirim'].includes(patient.status_pesan) || seen.has(patient.kode_booking)) return false;
    seen.add(patient.kode_booking);
    return true;
  }) : [];

  return {
    total: open.length,
    jadwal_ulang: open.filter(patient => patient.status_pesan === 'jadwal_ulang'),
    terkirim: open.filter(patient => patient.status_pesan === 'terkirim'),
    complete: (code: string) => setDone(previous => previous.includes(code) ? previous : [...previous, code]),
    reset: () => setDone([]),
  };
}
