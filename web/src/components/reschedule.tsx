'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Slot = { id: string; hari: string; jam: string };

export function Reschedule({ code, currentTime, slots }: {
  code: string;
  currentTime: string;
  slots: Slot[];
}) {
  const [selected, setSelected] = useState('');
  const [preview, setPreview] = useState<Slot>();
  return <section className="panel">
    <h1>Pilih jadwal pengganti</h1>
    <p>Jadwal datang saat ini pukul {currentTime} WIB. Pilihan di bawah memakai data simulasi.</p>
    <form className="mt-4 grid gap-4" onSubmit={event => {
      event.preventDefault();
      setPreview(slots.find(slot => slot.id === selected));
    }}>
      <fieldset className="grid gap-2">
        <legend>Pilihan jadwal</legend>
        {slots.map(slot => <label key={slot.id} className="flex min-h-11 items-center gap-3">
          <input type="radio" name="slot" value={slot.id} checked={selected === slot.id} onChange={() => {
            setSelected(slot.id);
            setPreview(undefined);
          }} />
          {slot.hari}, {slot.jam} WIB
        </label>)}
      </fieldset>
      {slots.length === 0 && <p>Belum ada slot pengganti.</p>}
      <Button type="submit" disabled={!selected}>Tinjau pilihan</Button>
      <div role="status">{preview && <p>{preview.hari}, {preview.jam} WIB dipilih untuk simulasi. Jadwal awal masih berlaku.</p>}</div>
      <Button asChild variant="secondary"><Link href={`/k/${code}`}>Kembali ke jam datang</Link></Button>
    </form>
  </section>;
}
