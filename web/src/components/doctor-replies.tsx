'use client';
import { useState } from 'react';
import { type Snapshot, useWorkspace } from '@/lib/api/resource';
import { persistent } from '@/lib/api/demo';
import { AnimatedModal } from './ui/animated-modal';
import { menit } from '@/lib/format';
import type { Sesi } from '@/lib/types';

function shifted(time: string, minutes: number) {
  const n = (menit(time) + minutes) % 1440;
  return [Math.floor(n / 60), n % 60].map(part => String(part).padStart(2, '0')).join('.');
}

export function updateDoctorSession(previous: Snapshot, session: Sesi, action: string, delay: number, time: string): Snapshot {
  const status = action === 'Batal praktik' ? action : 'Dikonfirmasi dokter';
  const previousStart = previous.sesi.find(s => s.id === session.id)?.prediksi_mulai;
  const note = delay && previousStart
    ? `Jam mulai diubah dari ${previousStart} menjadi ${shifted(previousStart, delay)} WIB.`
    : status;
  return {
      ...previous,
      sesi: previous.sesi.map(s => s.id !== session.id ? s : {
        ...s, prediksi_mulai: shifted(s.prediksi_mulai, delay), konfirmasi_dokter: status + ' · ' + time,
        status: action === 'Batal praktik' ? 'batal' : s.status === 'menunggu_konfirmasi' ? 'terlambat_terkonfirmasi' : s.status,
      }),
      administrasi: {...previous.administrasi, timeline: [...previous.administrasi.timeline, {jam:time, judul:session.dokter + ': ' + action, catatan:note}]},
      antrean_rina: session.id !== 's-pd-rina' || !delay ? previous.antrean_rina : previous.antrean_rina.map(p => ({
        ...p, jam_datang: shifted(p.jam_datang, delay), perkiraan_dipanggil: shifted(p.perkiraan_dipanggil, delay),
        saran_berangkat: shifted(p.saran_berangkat, delay),
      })),
    };
}

export function doctorConfirmed(session: Sesi) {
  return session.status === 'terlambat_terkonfirmasi' || session.konfirmasi_dokter.startsWith('Dikonfirmasi dokter');
}

export function DoctorReplies({ session, onReply }: { session: Sesi; onReply?: (message: string) => void }) {
  const { apply, commit } = useWorkspace();
  const [revising, setRevising] = useState(false);
  const [editing, setEditing] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  async function respond(action: string, delay = 0) {
    const time = new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'});
    if (persistent) {
      const ok = await commit('/demo/dokter/' + session.id + '/balasan', { tombol: delay ? 'ubah_jam' : action === 'Batal praktik' ? 'batal' : 'sesuai_prediksi', menit: delay, prediksi_mulai: session.prediksi_mulai });
      if (!ok) return;
    } else apply(session.dokter + ': ' + action, previous => updateDoctorSession(previous, session, action, delay, time));
    setEditing(false);
    setRevising(false);
    onReply?.(action);
  }
  if (session.status === 'batal') return <p>Praktik dibatalkan.</p>;
  if (session.status === 'berjalan') return <p>Praktik sudah mulai.</p>;
  if (doctorConfirmed(session) && !revising) return <div className="wa-actions">
    <button onClick={() => setRevising(true)}>Ubah keputusan</button>
  </div>;
  return <div className="wa-actions"><button onClick={() => respond('Sesuai prediksi')}>Sesuai prediksi</button>
    <button aria-expanded={editing} onClick={() => setEditing(!editing)}>Ubah jam mulai</button>
    {editing && <div>{[15,30,60].map(n => <button key={n} onClick={() => respond('Mulai ' + shifted(session.prediksi_mulai,n), n)}>+{n} menit</button>)}</div>}
    <button onClick={() => setCancelOpen(true)}>Batal praktik</button>
    <AnimatedModal title="Batalkan praktik hari ini?" open={cancelOpen} onOpenChange={setCancelOpen}>
      <p>Pasien akan ditawari jadwal pengganti.</p><button className="button secondary" onClick={()=>setCancelOpen(false)}>Kembali</button>
      <button className="button primary" onClick={()=>{setCancelOpen(false);respond('Batal praktik');}}>Ya, batalkan praktik</button>
    </AnimatedModal></div>;
}
