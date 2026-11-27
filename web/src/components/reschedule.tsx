'use client';

import { persistent } from '@/lib/api/demo';
import { useWorkspace, useSnapshot } from '@/lib/api/resource';
import { useVisitChanges } from '@/lib/visit-changes';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Slot = { id: string; hari: string; jam: string };

export function Reschedule({ code, slots }: {
  code: string;
  slots: Slot[];
}) {
  const { commit } = useWorkspace();
  const currentTime = useSnapshot().antrean_rina.find(p => p.kode_booking === code)?.jam_datang;
  const { changes, schedule } = useVisitChanges();
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState('');
  const [preview, setPreview] = useState<Slot>();
  return <section className="panel">
    <h1>Pilih jadwal pengganti</h1>
    <p>Jadwal datang saat ini {changes[code]?.slot.hari} pukul {changes[code]?.slot.jam ?? currentTime} WIB. Pilihan di bawah memakai data contoh.</p>
    <form className="mt-4 grid gap-4" onSubmit={event => {
      event.preventDefault();
      setPreview(slots.find(slot => slot.id === selected));
    }}>
      <fieldset className="grid gap-2">
        <legend>Pilihan jadwal</legend>
        {slots.filter(slot=>!Object.values(changes).some(c=>c.slot.id===slot.id)).map(slot => <label key={slot.id} className="flex min-h-11 items-center gap-3">
          <input type="radio" name="slot" value={slot.id} checked={selected === slot.id} onChange={() => {
            setSelected(slot.id);
            setPreview(undefined);
          }} />
          {slot.hari}, {slot.jam} WIB
        </label>)}
      </fieldset>
      {slots.length === 0 && <p>Belum ada slot pengganti.</p>}
      <Button type="submit" disabled={!selected}>Tinjau pilihan</Button>
      <div role="status">{message}</div>
      {preview && <Button type="button" onClick={async ()=>{const ok=persistent ? await commit('/kunjungan/'+code+'/jadwal-ulang',{slot_id:preview.id}) : schedule(code,preview);setMessage(ok?'Pilihan jadwal disimpan dalam sesi ini.':'Slot sudah terisi. Pilih jadwal lain.');setPreview(undefined);setSelected('');}}>Konfirmasi {preview.hari}, {preview.jam}</Button>}
      <Button asChild variant="secondary"><Link href={`/k/${code}`}>Kembali ke jam datang</Link></Button>
    </form>
  </section>;
}
