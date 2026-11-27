'use client';
import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useWorkspace } from '@/lib/api/resource';
import { Button } from './ui/button';

export function SessionAction({ action }: { action: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { data, apply } = useWorkspace();
  const session = data.sesi[0];
  const [time, setTime] = useState('');
  const reduce = useReducedMotion();
  const editing = action === 'Ubah jam mulai';
  return <><button className="button ghost" onClick={()=>{setTime(session.prediksi_mulai.replace('.',':'));dialog.current?.showModal();}}>{action}</button>
    <dialog ref={dialog} className="dialog" aria-label={action}><motion.form initial={reduce ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}}
      onSubmit={e=>{e.preventDefault();apply(action,prev=>({...prev,sesi:prev.sesi.map(s=>s.id!==session.id?s:{
        ...s, konfirmasi_dokter: action, prediksi_mulai: editing ? time.replace(':','.') : s.prediksi_mulai,
        status: action === 'Batalkan praktik' ? 'batal' : s.status,
      })}));dialog.current?.close();}}>
      <h2>{action}</h2><p>{session.pasien} pasien berada dalam sesi ini. Perubahan berlaku pada ruang kerja saat ini.</p>
      {editing && <label>Jam mulai<input type="time" value={time} required onChange={e=>setTime(e.target.value)} /></label>}
      <div className="form-actions"><Button variant="secondary" type="button" onClick={()=>dialog.current?.close()}>Kembali</Button><Button type="submit">Konfirmasi</Button></div>
    </motion.form></dialog></>;
}
