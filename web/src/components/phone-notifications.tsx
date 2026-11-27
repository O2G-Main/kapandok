'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BadgeCheck, Camera, Check, CheckCheck, LockKeyhole, Mic, Paperclip, Phone, Plus, Send, Video } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { PhoneFrame } from './phone-frame';
import { useSessionField, useWorkspace } from '@/lib/api/resource';
import { RubberSegment } from './ui/rubber-segment';
import { DoctorReplies } from './doctor-replies';
import SwipeToast from './ui/SwipeToast';
import './wa-chat.css';

export function Chat({ doctor, id = 's-pd-rina', code = 'KD-4812', landing = false }: { doctor: boolean; id?: string; code?: string; landing?: boolean }) {
  const { data, apply, log } = useWorkspace();
  const [messages, setMessages] = useSessionField<string[]>('chat-' + (doctor ? id : code), []);
  const [draft, setDraft] = useState('');
  const [receipt, setReceipt] = useState(2);
  const reduced = useReducedMotion();
  const session = data.sesi.find(s => s.id === id);
  const patient = data.antrean_rina.find(p => p.kode_booking === code);
  useEffect(() => {
    if (receipt >= 2) return;
    const timer = setTimeout(() => setReceipt(receipt + 1), 450);
    return () => clearTimeout(timer);
  }, [receipt]);
  if (!session || (!doctor && !patient)) return null;
  const cancelled = session.status === 'batal';
  function reply(text: string) { setMessages(prev => [...prev,text]); setReceipt(0); setDraft(''); }
  const changed = log.some(entry => entry.title.startsWith(session.dokter + ':'));
  return <section className="wa" aria-label="Percakapan WhatsApp KapanDok">
    <header><span className="wa-avatar"><Plus /></span><div><strong>KapanDok <BadgeCheck aria-label="Akun bisnis terverifikasi" /></strong><small>online</small></div><Video/><Phone/></header>
    <div className="wa-thread" role="log"><small className="wa-day">Hari ini</small><small className="wa-lock"><LockKeyhole size={13}/> Pesan dilindungi enkripsi ujung ke ujung.</small>
    <div className="wa-bubble">{cancelled ? 'Praktik hari ini dibatalkan. Silakan pilih jadwal pengganti.' : doctor ?
      `Praktik ${session.dokter} hari ini diprediksi mulai ${session.prediksi_mulai} (rentang ${session.rentang}). Konfirmasi?` :
      `${patient!.nama}, praktik diperkirakan mulai ${session.prediksi_mulai}. Berangkat pukul ${patient!.saran_berangkat}, tiba di poli ${patient!.jam_datang}, dan perkiraan dipanggil ${patient!.perkiraan_dipanggil}.`}
      <time>{data.snapshot}</time>
      {doctor ? <DoctorReplies session={session} onReply={reply}/> : <div className="wa-actions">
        {!cancelled && <button onClick={() => {reply('Hadir'); apply('Konfirmasi hadir ' + code, prev => ({...prev, antrean_rina:prev.antrean_rina.map(p=>p.kode_booking===code?{...p,status_pesan:'hadir'}:p)}));}}>Hadir</button>}
        <Link href={'/k/'+code+'/jadwal-ulang'}>Jadwal ulang</Link></div>}
    </div>
    {doctor && session.konfirmasi_dokter.startsWith('Pengingat') && <div className="wa-bubble">Mohon konfirmasi jam mulai praktik hari ini.</div>}
    {!doctor && changed && <SwipeToast inline title="Pembaruan jadwal dokter" description={cancelled ? 'Silakan pilih jadwal ulang.' : 'Jam kunjungan terbaru tertera di atas.'} duration={0}/>}
    {messages.map((msg,i) => <div className="wa-bubble out" key={i}>{msg}<time>{data.snapshot} {i===messages.length-1 && receipt===0 ? <Check/> : <CheckCheck style={{color:i===messages.length-1 && receipt===1?'gray':'#53bdeb'}}/>}</time></div>)}
    {draft && <div aria-label="Sedang mengetik" className="wa-bubble out">{[0,1,2].map(i=><motion.span key={i} animate={{opacity:reduced?1:[.3,1,.3]}} transition={{repeat:Infinity,duration:.9,delay:i*.15}}>•</motion.span>)}</div>}
    {landing && <Link className="wa-detail" href={doctor?'/dokter/'+id:'/k/'+code}>{doctor?'Lihat antrean dokter':'Buka jam datang'}</Link>}
    </div><form onSubmit={e=>{e.preventDefault();if(draft.trim())reply(draft.trim());}}><Paperclip/><input aria-label="Pesan" placeholder="Pesan" value={draft} onChange={e=>setDraft(e.target.value)}/><Camera/>{draft.trim()?<button aria-label="Kirim pesan"><Send/></button>:<Mic/>}</form></section>;
}

export function VisitPhone({children, code, id}: {children:React.ReactNode; code?:string; id?:string}) {
  const [chat,setChat] = useState(false);
  return <><button className="button secondary" onClick={()=>setChat(!chat)}>{chat?'Kembali ke detail':'Buka percakapan WhatsApp'}</button><PhoneFrame>{chat?<Chat doctor={!!id} code={code} id={id}/>:children}</PhoneFrame></>;
}

export function PhoneNotifications() {
  const [role,setRole] = useState('dokter');
  const [source] = useSessionField('source','Data sintesis');
  return <section><h2>Pesan perubahan jadwal</h2>{source==='Data sintesis'?<>
    <RubberSegment aria-label="Penerima pesan" items={[{value:'dokter',label:'Dokter'},{value:'pasien',label:'Pasien'}]} value={role} onChange={setRole}/>
    <PhoneFrame><Chat key={role} doctor={role==='dokter'} landing/></PhoneFrame></>:<p>Belum ada notifikasi dari sumber aktif.</p>}</section>;
}
