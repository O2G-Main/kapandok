'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, CalendarDays, Clock3, Users } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { LogoSymbol, LogoWordmark } from '@/components/logo';
import { PillNav } from '@/components/ui/pill-nav';
import BlurText from '@/components/ui/BlurText';
import { NumberTicker } from '@/components/ui/number-ticker';
import { PhoneNotifications } from '@/components/phone-notifications';
import { useSnapshot } from '@/lib/api/resource';
import './treasury.css';

export default function Home() {
  const data = useSnapshot();
  const [tab, setTab] = useState('Ringkasan');
  const device = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: device, offset: ['start 96%', 'start 18%'] });
  const rotateX = useTransform(scrollYProgress, [0,1], [24,0]);
  const scale = useTransform(scrollYProgress, [0,1], [.9,1]);
  const rina = data.sesi[0];
  const sri = data.antrean_rina.find(p => p.kode_booking === 'KD-4812')!;
  const times = [['Mulai praktik', rina.prediksi_mulai], ['Jam datang', sri.jam_datang], ['Dipanggil', sri.perkiraan_dipanggil]];
  const steps = [['Sinyal rumah sakit','Petugas memantau perubahan waktu praktik dari aktivitas dokter.'],['Konfirmasi dokter','Dokter meninjau perkiraan mulai dan mengonfirmasi jam praktik.'],['Jam datang pasien','Pasien menerima jam datang, lalu memilih hadir atau jadwal ulang.']];
  return <div className="treasury"><a className="skip-link" href="#konten">Lewati navigasi</a>
    <header className="tr-nav"><Link href="/" aria-label="KapanDok" className="logo-lockup"><LogoSymbol/><LogoWordmark/></Link><PillNav/><Link className="tr-action" href="/cek">Kode booking</Link></header>
    <main id="konten"><section className="tr-hero"><div className="landing-copy tr-copy">
      <h1><BlurText text="Jadwal dokter,"/><BlurText text="jam datang pribadi."/></h1>
      <p>Ketahui kapan dokter mulai praktik dan kapan Anda perlu berangkat ke {data.rumah_sakit}.</p>
      <div className="tr-actions"><Link href="/jadwal">Lihat jadwal dokter</Link><Link href="/masuk">Masuk ruang kerja</Link></div></div>
      <div className="tr-device-wrap" ref={device}><motion.div className="tr-device" style={reduced ? undefined : {rotateX,scale}}>
      <aside><b>KapanDok</b><small>Ruang kerja</small>{['Ringkasan','Antrean','Aktivitas'].map((name,i)=>{const Icon=[CalendarDays,Users,Clock3][i];return <button key={name} aria-pressed={name===tab} onClick={()=>setTab(name)}><Icon size={15}/>{name}</button>;})}</aside>
      <div className="tr-screen"><small>Penyakit Dalam / {rina.dokter}</small><h2>{tab}</h2>
      {tab==='Ringkasan' ? <><span>Perkiraan mulai praktik</span><strong className="tr-time">{rina.prediksi_mulai}</strong><div className="tr-cards">{times.map(([k,v])=><div key={k}><small>{k}</small><b>{v}</b></div>)}</div><h3>Jadwal kunjungan</h3><p>{sri.nama} · Antrean {sri.antrean}</p></> : tab==='Antrean' ? <ul>{data.antrean_rina.slice(0,5).map(p=><li key={p.kode_booking}>Antrean {p.antrean}<b>{p.jam_datang}</b></li>)}</ul> : <ul>{data.administrasi.timeline.map(e=><li key={e.jam+e.judul}>{e.judul}<b>{e.jam}</b></li>)}</ul>}</div></motion.div>
      <div className="tr-float"><small>Sesi dokter</small><b>{rina.jadwal.slice(0,5)}　→　{rina.prediksi_mulai}</b></div>
      <Link className="tr-float tr-second" href="/k/KD-4812"><small>Saran berangkat · {sri.nama}</small><b>{sri.saran_berangkat} WIB <ArrowUpRight size={16}/></b></Link></div></section>
      <section className="tr-benefits"><small>Rawat jalan</small><h2>Satu jadwal untuk petugas.<br/>Jam datang untuk setiap pasien.</h2><div>{[[data.sesi.length,'Sesi praktik'],[rina.pasien,'Pasien dr. Rina'],[data.ringkasan_pesan_rina.konfirmasi_hadir,'Konfirmasi hadir']].map(([n,label])=><article key={label}><NumberTicker value={Number(n)}/><p>{label}</p></article>)}</div></section>
      <section className="tr-flow"><div><small>Alur kunjungan</small><h2>Dari poli ke ponsel Anda.</h2>{steps.map(([title,desc],i)=><article key={title}><small>0{i+1}</small><h3>{title}</h3><p>{desc}</p></article>)}</div><PhoneNotifications/></section>
      <section className="tr-faq"><h2>Pertanyaan pasien</h2><div>{[
        ['Mengapa jam datang saya berubah?', 'Jam mulai dokter dapat bergeser. Periksa jam datang terbaru sebelum berangkat.'],
        ['Di mana saya melihat jam datang?', 'Buka tautan pada pesan kunjungan atau masukkan kode booking melalui menu Kode booking.'],
        ['Bagaimana jika saya berhalangan hadir?', 'Buka halaman jam datang Anda dan pilih Jadwal ulang untuk meninjau slot pengganti.'],
      ].map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
      <section className="tr-end"><h2>Sudah punya jadwal kunjungan?</h2><Link className="tr-action" href="/cek">Cek jam datang <ArrowUpRight size={16}/></Link></section></main>
      <footer className="tr-footer"><p>{data.rumah_sakit}</p><Link href="/bantuan">Bantuan</Link><Link href="/privasi">Privasi</Link><strong aria-hidden="true">KapanDok</strong></footer></div>;
}
