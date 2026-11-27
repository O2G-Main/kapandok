'use client';
import Link from 'next/link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { BadgeCheck, Camera, Check, CheckCheck, LockKeyhole, Mic, Paperclip, Phone, Plus, Send, Video } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { persistent } from '@/lib/api/demo';
import { PhoneFrame } from './phone-frame';
import { useSessionField, useWorkspace } from '@/lib/api/resource';
import { RubberSegment } from './ui/rubber-segment';
import { doctorConfirmed, DoctorReplies } from './doctor-replies';
import SwipeToast from './ui/SwipeToast';
import './wa-chat.css';

export function Chat({ onOpenPatient, doctor, id = 's-pd-rina', code = 'KD-4812', landing = false }: { onOpenPatient?: () => void; doctor: boolean; id?: string; code?: string; landing?: boolean }) {
  const { data, apply, log, commit } = useWorkspace();
  const [messages, setMessages] = useSessionField<{text:string; ack?:string; time:string}[]>('chat-' + (doctor ? id : code), []);
  const [draft, setDraft] = useState('');
  const [receipt, setReceipt] = useState(2);
  const thread = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [messages.length, doctor, id, code]);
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
  function reply(text: string, ack?: string) {
    const now = new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'});
    setMessages(prev => [...prev,{text,ack,time:[now,data.snapshot,prev.at(-1)?.time ?? ''].sort().at(-1)!}]); setReceipt(0); setDraft(''); }
  const changed = log.some(entry => entry.title.startsWith(session.dokter + ':'));
  return <section className="wa" aria-label="Percakapan WhatsApp KapanDok">
    <header><span className="wa-avatar"><Plus /></span><div><strong>KapanDok <BadgeCheck aria-label="Akun bisnis terverifikasi" /></strong><small>online</small></div><Video/><Phone/></header>
    <div ref={thread} className="wa-thread" role="log"><small className="wa-day">Hari ini</small><small className="wa-lock"><LockKeyhole size={13}/> Pesan dilindungi enkripsi ujung ke ujung.</small>
    <div className="wa-bubble">{doctor ? `Sesi hari ini: ${session.dokter}, Poli ${session.poli}. Jadwal praktik ${session.jadwal}.` : `Kunjungan atas nama ${patient!.nama} terdaftar di Poli ${session.poli}. Nomor antrean Anda ${patient!.antrean}.`}<time>08.40</time></div>
    {doctor && id==='s-pd-rina' && <><div className="wa-bubble">{data.administrasi.timeline.find(event=>event.judul.startsWith('Prediksi mulai'))?.judul}. Apakah jadwal ini sesuai?<time>08.40</time></div><div className="wa-bubble out">Sesuai prediksi<time>08.41 <CheckCheck color="#53bdeb"/></time></div><div className="wa-bubble">Terima kasih, konfirmasi diterima. Pasien akan menerima jam datang terbaru.<time>08.43</time></div></>}
        <div className="wa-bubble">{cancelled ? (doctor ? 'Pembatalan praktik tercatat.' : 'Praktik hari ini dibatalkan. Silakan pilih jadwal pengganti.') :
      doctor && doctorConfirmed(session) ? `Jam mulai dikonfirmasi: ${session.prediksi_mulai} WIB. ${session.konfirmasi_dokter}.` :
      doctor && session.status === 'berjalan' ? `Praktik sudah mulai pukul ${session.prediksi_mulai} WIB.` : doctor ?
      `Praktik ${session.dokter} hari ini diprediksi mulai ${session.prediksi_mulai} (rentang ${session.rentang}). Konfirmasi?` :
      `${patient!.nama}, praktik diperkirakan mulai ${session.prediksi_mulai}. Berangkat pukul ${patient!.saran_berangkat}, tiba di poli ${patient!.jam_datang}, dan perkiraan dipanggil ${patient!.perkiraan_dipanggil}.`}
      <time>{data.snapshot}</time>
    </div>
    {!doctor && !cancelled && patient?.status_pesan==='hadir' && !messages.some(m=>m.text==='Hadir') && <><div className="wa-bubble out">Hadir<time>{data.snapshot} <CheckCheck color="#53bdeb"/></time></div><div className="wa-bubble">Terima kasih. Kehadiran Anda tercatat.<time>{data.snapshot}</time></div></>}
    {doctor && session.konfirmasi_dokter.startsWith('Pengingat') && <div className="wa-bubble">Mohon konfirmasi jam mulai praktik hari ini.</div>}
    {!doctor && changed && <SwipeToast inline title="Pembaruan jadwal dokter" description={cancelled ? 'Silakan pilih jadwal ulang.' : session.konfirmasi_dokter + '. Jam kunjungan terbaru tertera di atas.'} duration={0}/>}
    {messages.map((msg,i) => <Fragment key={i}><div className="wa-bubble out">{msg.text}<time>{msg.time} {i===messages.length-1 && receipt===0 ? <Check/> : <CheckCheck style={{color:i===messages.length-1 && receipt===1?'gray':'#53bdeb'}}/>}</time></div>{msg.ack && <div className="wa-bubble">{msg.ack}{msg.text==='Hadir' && onOpenPatient && <button className="wa-detail" onClick={onOpenPatient}>Buka tampilan pasien</button>}{msg.text==='Jadwal ulang' && <Link className="wa-detail" href={'/k/'+code+'/jadwal-ulang'}>Pilih slot pengganti</Link>}<time>{msg.time}</time></div>}</Fragment>)}
    {draft && <div aria-label="Sedang mengetik" className="wa-bubble out">{[0,1,2].map(i=><motion.span key={i} animate={{opacity:reduced?1:[.3,1,.3]}} transition={{repeat:Infinity,duration:.9,delay:i*.15}}>•</motion.span>)}</div>}
    {landing && <Link className="wa-detail" href={doctor?'/dokter/'+id:'/k/'+code}>{doctor?'Lihat antrean dokter':'Buka jam datang'}</Link>}
    </div><div className="wa-quick">      {doctor ? <DoctorReplies session={session} onReply={text=>reply(text,text==='Batal praktik'?'Pembatalan diterima. Pasien dapat memilih jadwal pengganti.':'Terima kasih, konfirmasi diterima. Pasien akan menerima jam datang terbaru.')}/> : <div className="wa-actions">
        {!cancelled && <button onClick={async () => {if (persistent && !await commit('/demo/pasien/'+code+'/balasan',{tombol:'hadir'})) return; reply('Hadir','Terima kasih. Kehadiran Anda tercatat.'); if (!persistent) apply('Konfirmasi hadir ' + code, prev => ({...prev, antrean_rina:prev.antrean_rina.map(p=>p.kode_booking===code?{...p,status_pesan:'hadir'}:p)}));}}>Hadir</button>}
        <button onClick={async ()=>{if (!persistent || await commit('/demo/pasien/'+code+'/balasan',{tombol:'jadwal_ulang'})) reply('Jadwal ulang','Silakan pilih slot pengganti.');}}>Jadwal ulang</button></div>}
</div><form onSubmit={e=>{e.preventDefault();if(draft.trim())reply(draft.trim());}}><Paperclip/><input aria-label="Pesan" placeholder="Pesan" value={draft} onChange={e=>setDraft(e.target.value)}/><Camera/>{draft.trim()?<button aria-label="Kirim pesan"><Send/></button>:<Mic/>}</form></section>;
}

export function VisitPhone({children, code, id, patientSessionId, startChat = false}: {
  children: React.ReactNode; patientSessionId?: string; code?: string; id?: string; startChat?: boolean;
}) {
  const [view, setView] = useState(startChat ? 'wa' : 'portal');
  return <div className="visit-phone">
    <div className="phone-view-switch"><RubberSegment aria-label="Tampilan HP" value={view} onChange={setView}
      items={[{value:'wa',label:'WhatsApp'}, {value:'portal',label:id ? 'Portal dokter' : 'Portal pasien'}]} /></div>
    <PhoneFrame>{view === 'wa' ? <Chat doctor={!!id} code={code} id={id ?? patientSessionId} onOpenPatient={() => setView('portal')} /> : children}</PhoneFrame>
    {startChat && <Link className="button ghost" href="/masuk">Kembali ke pilihan peran</Link>}
  </div>;
}
