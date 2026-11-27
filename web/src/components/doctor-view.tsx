'use client';
import Link from 'next/link';
import { useWorkspace, useSessionField } from '@/lib/api/resource';
import { PhoneFrame } from './phone-frame';
import { useState } from 'react';
import { Button } from './ui/button';

export function DoctorView({ id, phone = false, admin = false }: { id: string; phone?: boolean; admin?: boolean }) {
  const { data, apply, log } = useWorkspace();
  const [time, setTime] = useState('');
  const [editing, setEditing] = useState(false);
  const session = data.sesi.find(s => s.id === id);
  const [directory] = useSessionField('directory-dokter', data.sesi.map(s => ({ id: s.id, nama: s.dokter, detail: s.poli })));
  const record = directory.find(r => r.id === id);
  if (!session && admin && record) return <section className="panel"><h1>{record.nama}</h1><p>Poli {record.detail} · Belum ada jadwal praktik.</p><Link href={`/admin/dokter/${id}/ubah`}>Ubah dokter</Link></section>;
  if (!session) return <p>Jadwal belum tersedia.</p>;
  function confirm(action: string, value?: string) {
    apply(`${session?.dokter}: ${action}`, prev => ({ ...prev, sesi: prev.sesi.map(s => s.id !== id ? s : {
      ...s, prediksi_mulai: value ?? s.prediksi_mulai, konfirmasi_dokter: action,
      status: action === 'Batal praktik' ? 'batal' : s.status,
    }) }));
    setEditing(false);
  }
  const summary = <><h1>{session.dokter}</h1><p>Poli {session.poli} · {session.jadwal}</p><h2>Perkiraan mulai {session.prediksi_mulai}</h2><p>Rentang {session.rentang} WIB · {session.pasien} pasien</p></>;
  if (!phone) return <section className="panel">{summary}<p>Jadwal tersedia untuk Senin, 9 November 2026.</p>{admin && <Link href={`/admin/dokter/${id}/ubah`}>Ubah dokter</Link>}</section>;
  return <PhoneFrame>{summary}<div className="grid gap-2 my-4"><Button onClick={() => confirm('Sesuai prediksi')}>Sesuai prediksi</Button><Button variant="secondary" onClick={() => setEditing(true)}>Ubah jam mulai</Button>
    {editing && <form onSubmit={e => { e.preventDefault(); confirm('Jam mulai diperbarui', time.replace(':','.')); }}><label>Jam mulai<input required type="time" value={time} onChange={e => setTime(e.target.value)} /></label><button>Simpan</button></form>}
    <Button variant="secondary" onClick={() => { if (window.confirm('Batalkan praktik hari ini?')) confirm('Batal praktik'); }}>Batal praktik</Button></div>
    <h2>Antrean</h2>{id === data.sesi[0].id && <ul>{data.antrean_rina.map(p => <li key={p.antrean}>Antrean {p.antrean} · {p.jam_datang}</li>)}</ul>}
    <h2>Riwayat konfirmasi</h2><p>{session.konfirmasi_dokter}</p>{log.filter(x => x.title.startsWith(session.dokter + ':')).map((x,i) => <p key={i}>{x.time} · {x.title}</p>)}</PhoneFrame>;
}
