'use client';

import { persistent } from '@/lib/api/demo';
import type { Pasien } from '@/lib/types';
import { AnimatedList } from '@/components/ui/animated-list';
import Link from 'next/link';
import { useState } from 'react';
import { StatusBadge } from '@/components/shared';
import { useSessionField, useSnapshot, useApiResource } from '@/lib/api/resource';

export function PatientDirectory({ initialQuery }: { initialQuery: string }) {
  const { antrean_rina, sesi } = useSnapshot();
  const [query, setQuery] = useState(initialQuery);
  const term = query.trim().toLowerCase();
  const all = useApiResource<(Pasien & {sesi_id:string})[]>('/pasien');
  const patients = all.data ?? antrean_rina.map(p=>({...p,sesi_id:sesi[0].id}));
  const results = patients.filter(patient =>
    patient.nama.toLowerCase().includes(term) || patient.kode_booking.toLowerCase().includes(term),
  );

  const [source] = useSessionField('source', 'Data sintesis');
  const [imported] = useSessionField<{ name: string; code: string; session: string }[]>('csv-rows', []);
  if (source !== 'Data sintesis') return <section className="panel"><h1>Pasien hari ini</h1><label>Cari pasien<input value={query} onChange={e=>setQuery(e.target.value)} /></label>{source === 'CSV' ? imported.filter(r=>(r.name+' '+r.code).toLowerCase().includes(term)).map(r=><p key={r.code}>{r.name} · {r.code} · {r.session}</p>) : <p>Belum ada sumber data aktif.</p>}</section>;
  return <>
    <div className="page-heading"><div><h1>Pasien hari ini</h1><p>{persistent ? 'Kunjungan seluruh poli hari ini' : 'Daftar kunjungan pada sesi '+sesi[0].dokter}</p></div></div>
    <section className="panel grid gap-4">
      <label className="grid gap-2">
        Cari pasien atau kode booking
        <input className="min-h-11 rounded-md border px-3" value={query}
          onChange={event => setQuery(event.target.value)} placeholder="Nama atau kode booking" />
      </label>
      <p role="status">{results.length} pasien ditemukan</p>
      <AnimatedList role="list" delay={40}>
        {results.map(patient => <div role="listitem" key={patient.kode_booking} className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div>
            <Link className="font-semibold underline" href={`/app/sesi/${patient.sesi_id}?q=${encodeURIComponent(patient.kode_booking)}`}>{patient.nama}</Link>
            <p>Antrean {patient.antrean} · {patient.kode_booking} · {patient.jam_datang} WIB</p>
          </div>
          <StatusBadge status={patient.status_pesan} />
        </div>)}
      </AnimatedList>
    </section>
  </>;
}
