'use client';

import Link from 'next/link';
import { useState } from 'react';
import { StatusBadge } from '@/components/shared';
import { useSnapshot } from '@/lib/api/resource';

export function PatientDirectory({ initialQuery }: { initialQuery: string }) {
  const { antrean_rina, sesi } = useSnapshot();
  const [query, setQuery] = useState(initialQuery);
  const term = query.trim().toLowerCase();
  const results = antrean_rina.filter(patient =>
    patient.nama.toLowerCase().includes(term) || patient.kode_booking.toLowerCase().includes(term),
  );

  return <>
    <div className="page-heading"><div><h1>Pasien hari ini</h1><p>Antrean simulasi {sesi[0].dokter}</p></div></div>
    <section className="panel grid gap-4">
      <label className="grid gap-2">
        Cari pasien atau kode booking
        <input className="min-h-11 rounded-md border px-3" value={query}
          onChange={event => setQuery(event.target.value)} placeholder="Nama atau kode booking" />
      </label>
      <p role="status">{results.length} pasien ditemukan</p>
      <ul className="grid gap-3">
        {results.map(patient => <li key={patient.kode_booking} className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div>
            <Link className="font-semibold underline" href={`/app/sesi/${sesi[0].id}?q=${encodeURIComponent(patient.kode_booking)}`}>{patient.nama}</Link>
            <p>Antrean {patient.antrean} · {patient.kode_booking} · {patient.jam_datang} WIB</p>
          </div>
          <StatusBadge status={patient.status_pesan} />
        </li>)}
      </ul>
    </section>
  </>;
}
