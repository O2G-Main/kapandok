'use client';

import { persistent, readApi } from '@/lib/api/demo';
import { useSnapshot } from '@/lib/api/resource';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function BookingForm() {
  const data = useSnapshot();
  const router = useRouter();
  const [invalid, setInvalid] = useState(false);

  return <form className="mt-4 grid gap-3" onSubmit={async event => {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get('kode') ?? '').trim().toUpperCase();
    const session = data.sesi.find(item => item.id.toUpperCase() === code);
    if (session) {
      router.push('/dokter/' + session.id);
      return;
    }
    if (persistent) {
      try { await readApi('/kunjungan?kode='+encodeURIComponent(code)); } catch { setInvalid(true); return; }
    } else if (!data.antrean_rina.some(p => p.kode_booking === code)) {
      setInvalid(true);
      return;
    }
    router.push(`/k/${code}`);
  }}>
    <label htmlFor="kode">Kode booking</label>
    <input id="kode" name="kode" autoCapitalize="characters" spellCheck={false} required
      className="min-h-11 rounded-md border px-3" placeholder="KD-4812"
      aria-invalid={invalid} aria-describedby={invalid ? 'kode-error' : undefined}
      onChange={() => setInvalid(false)} />
    {invalid && <p id="kode-error" className="form-error" role="alert">Kode tidak ditemukan. Untuk contoh, gunakan KD-4812.</p>}
    <Button type="submit">Lihat jam datang</Button>
  </form>;
}
