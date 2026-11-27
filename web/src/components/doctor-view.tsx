'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useWorkspace, useSessionField } from '@/lib/api/resource';
import { VisitPhone } from './phone-notifications';
import { doctorConfirmed, DoctorReplies } from './doctor-replies';

export function DoctorView({ id, phone = false, admin = false, startChat = false }: { id: string; phone?: boolean; admin?: boolean; startChat?: boolean }) {
  const [all, setAll] = useState(false);
  const { data, log, baseline } = useWorkspace();
  const session = data.sesi.find(s => s.id === id);
  const [directory] = useSessionField('directory-dokter', data.sesi.map(s => ({ id: s.id, nama: s.dokter, detail: s.poli })));
  const record = directory.find(r => r.id === id);
  if (!session && admin && record) return <section className="panel"><h1>{record.nama}</h1><p>Poli {record.detail} · Belum ada jadwal praktik.</p><Link href={`/admin/dokter/${id}/ubah`}>Ubah dokter</Link></section>;
  if (!session) return <p>Jadwal belum tersedia.</p>;
  const summary = <><h1>{session.dokter}</h1><p>Poli {session.poli} · {session.jadwal}</p><h2>Perkiraan mulai {session.prediksi_mulai}</h2><p>Rentang {session.rentang} WIB · {session.pasien} pasien</p></>;
  if (!phone) return <section className="panel">{summary}<p>Jadwal tersedia untuk Senin, 9 November 2026.</p>{admin && <Link href={`/admin/dokter/${id}/ubah`}>Ubah dokter</Link>}</section>;
  const queue = id === 's-pd-rina' ? data.antrean_rina : [];
  const history = log.filter(entry => entry.title.startsWith(session.dokter + ':'));
  return <VisitPhone id={id} startChat={startChat}>
    <section className="doctor-summary">
      <small>Praktik hari ini</small><h1>{session.dokter}</h1>
      <p>Poli {session.poli} · {session.jadwal}</p>
      {session.status !== 'batal' && <><h2>{session.status === 'berjalan' ? 'Mulai praktik' : doctorConfirmed(session) ? 'Jam mulai dikonfirmasi' : 'Perkiraan mulai'} <strong>{session.prediksi_mulai}</strong></h2>
        {session.rentang.includes('-') && <p>Rentang prediksi awal {session.rentang} WIB</p>}</>}
      <p>{session.konfirmasi_dokter}</p><DoctorReplies session={session} />
    </section>
    <details className="doctor-disclosure"><summary>Antrean pasien · {session.pasien}</summary>
      {queue.length ? <><ul>{(all ? queue : queue.slice(0,5)).map(p =>
        <li key={p.antrean}><span>Antrean {p.antrean}</span><strong>{p.jam_datang}</strong></li>)}</ul>
        {queue.length > 5 && <button className="button ghost" onClick={() => setAll(!all)}>{all ? 'Tampilkan lima pertama' : 'Lihat semua'}</button>}</>
        : <p>Rincian antrean belum tersedia.</p>}
    </details>
    <details className="doctor-disclosure"><summary>Riwayat konfirmasi</summary>
      {history.map((entry,index) => <p key={index}>{entry.time} · {entry.title.slice(session.dokter.length + 2)}</p>)}
      <p>{baseline.sesi.find(s => s.id === id)?.konfirmasi_dokter}</p>
    </details>
  </VisitPhone>;
}
