'use client';
import { useState } from 'react';
import { AnimatedModal } from './ui/animated-modal';
import { useWorkspace } from '@/lib/api/resource';
import { Button } from './ui/button';

export function SessionAction({ action }: { action: string }) {
  const [open, setOpen] = useState(false);
  const { data, apply } = useWorkspace();
  const session = data.sesi[0];
  const [time, setTime] = useState('');
  const editing = action === 'Ubah jam mulai';
  return <><button className="button ghost" onClick={()=>{setTime(session.prediksi_mulai.replace('.',':'));setOpen(true);}}>{action}</button>
    <AnimatedModal title={action} open={open} onOpenChange={setOpen}><form
      onSubmit={e=>{e.preventDefault();apply(action,prev=>({...prev,sesi:prev.sesi.map(s=>s.id!==session.id?s:{
        ...s, konfirmasi_dokter: action, prediksi_mulai: editing ? time.replace(':','.') : s.prediksi_mulai,
        status: action === 'Batalkan praktik' ? 'batal' : s.status,
      })}));setOpen(false);}}>
      <p>{session.pasien} pasien berada dalam sesi ini. Perubahan berlaku pada ruang kerja saat ini.</p>
      {editing && <label>Jam mulai<input type="time" value={time} required onChange={e=>setTime(e.target.value)} /></label>}
      <div className="form-actions"><Button variant="secondary" type="button" onClick={()=>setOpen(false)}>Kembali</Button><Button type="submit">Konfirmasi</Button></div>
    </form></AnimatedModal></>;
}
