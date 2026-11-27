'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function BookingForm() {
  const router = useRouter();
  const [invalid, setInvalid] = useState(false);

  return <form className="mt-4 grid gap-3" onSubmit={event => {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get('kode') ?? '').trim().toUpperCase();
    if (code === 'S-PD-RINA') {
      router.push('/dokter/s-pd-rina');
      return;
    }
    if (code !== 'KD-4812') {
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
