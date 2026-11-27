'use client';
import Link from 'next/link';
import { CalendarDays, CheckCheck } from 'lucide-react';
import type { Pasien } from '@/lib/types';
import { useState } from 'react';
import { useWorkspace, useSessionField, useApiResource } from '@/lib/api/resource';
import { VisitPhone } from './phone-notifications';
import { doctorConfirmed, DoctorReplies } from './doctor-replies';

export function DoctorView({ id, phone = false, admin = false, startChat = false }: { id: string; phone?: boolean; admin?: boolean; startChat?: boolean }) {
  const [all, setAll] = useState(false);
  const { data, log, baseline } = useWorkspace();
  const directoryQueue = useApiResource<{antrean: Pick<Pasien,'nama'|'antrean'|'jenis'|'jam_datang'|'perkiraan_dipanggil'>[]}>(phone ? '/demo/dokter/'+id : '',false);
  const session = data.sesi.find(s => s.id === id);
  const [directory] = useSessionField('directory-dokter', data.sesi.map(s => ({ id: s.id, nama: s.dokter, detail: s.poli })));
  const record = directory.find(r => r.id === id);
  if (!session && admin && record) return <section className="panel"><h1>{record.nama}</h1><p>Poli {record.detail} · Belum ada jadwal praktik.</p><Link href={`/admin/dokter/${id}/ubah`}>Ubah dokter</Link></section>;
  if (!session) return <p>Jadwal belum tersedia.</p>;
  const summary = <><h1>{session.dokter}</h1><p>Poli {session.poli} · {session.jadwal}</p><h2>Perkiraan mulai {session.prediksi_mulai}</h2><p>Rentang {session.rentang} WIB · {session.pasien} pasien</p></>;
  if (!phone) return <section className="panel">{summary}<p>Jadwal tersedia untuk Senin, 9 November 2026.</p>{admin && <Link href={`/admin/dokter/${id}/ubah`}>Ubah dokter</Link>}</section>;
  const queue = directoryQueue.data?.antrean ?? (id === 's-pd-rina' ? data.antrean_rina.toSorted((a, b) => a.antrean - b.antrean) : []);
  const [first, ...rest] = queue;
  const prefix = session.dokter + ': ';
  const history = log.filter(entry => entry.title.startsWith(prefix));
  const initial = baseline.sesi.find(s => s.id === id);
  const decision = data.administrasi.timeline.findLast(event => event.judul.startsWith(prefix));
  const confirmed = doctorConfirmed(session);
  const cancelled = session.status === 'batal';
  const running = session.status === 'berjalan';
  const startLabel = running ? 'Praktik dimulai' : confirmed ? 'Jam mulai dikonfirmasi' : 'Perkiraan mulai';
  const approvedAt = session.konfirmasi_dokter.match(/^Sesuai prediksi \((\d{2}\.\d{2})\)$/)?.[1];
  let result = session.konfirmasi_dokter;
  if (approvedAt) {
    result = `Anda menyetujui prediksi pukul ${approvedAt}.`;
  } else if (confirmed && decision?.judul === prefix + 'Mulai ' + session.prediksi_mulai) {
    result = decision.catatan;
  } else if (confirmed && decision?.judul === prefix + 'Sesuai prediksi') {
    result = `Anda menyetujui prediksi pukul ${decision.jam}.`;
  }

  return <VisitPhone id={id} startChat={startChat}>
    <div className="doctor-portal">
      <section className="doctor-summary" aria-labelledby="practice-today">
        <p className="doctor-eyebrow"><CalendarDays aria-hidden="true" /> Praktik hari ini</p>
        <h1 id="practice-today">{session.dokter}</h1>
        <p className="doctor-meta">Poli {session.poli} · {session.jadwal}</p>
        <div className="doctor-verdict" aria-live="polite">
          {cancelled ? <h2>Praktik dibatalkan</h2> : <>
            <h2>{startLabel}</h2>
            <p className="doctor-start">{session.prediksi_mulai} <small>WIB</small></p>
            {session.rentang.includes('-') && <p className="doctor-meta">Rentang prediksi awal {session.rentang} WIB</p>}
          </>}
          <p className="doctor-result">{confirmed && !cancelled && <CheckCheck aria-hidden="true" />}{result}</p>
        </div>
        {!cancelled && !running && <DoctorReplies session={session} />}
      </section>

      {!cancelled && (first ? <>
        <section className="doctor-first" aria-labelledby="first-patient">
          <h2 id="first-patient">Pasien pertama terjadwal</h2>
          <div className="doctor-patient"><PatientIdentity patient={first} /></div>
          <dl className="doctor-times">
            <div><dt>Perkiraan dipanggil</dt><dd>{first.perkiraan_dipanggil} WIB</dd></div>
            <div><dt>Jam datang</dt><dd>{first.jam_datang} WIB</dd></div>
          </dl>
        </section>
        {rest.length > 0 && <section aria-labelledby="following-patients">
          <h2 id="following-patients">Antrean berikutnya</h2>
          <ol className="doctor-queue" start={2} id="doctor-next-patients">
            {(all ? rest : rest.slice(0, 4)).map(patient =>
              <li key={patient.antrean} className="doctor-patient">
                <PatientIdentity patient={patient} />
                <div className="doctor-call"><small>Perkiraan dipanggil</small><strong>{patient.perkiraan_dipanggil}</strong></div>
              </li>
            )}
          </ol>
          {rest.length > 4 && <button className="button ghost" aria-expanded={all} aria-controls="doctor-next-patients"
            onClick={() => setAll(!all)}>{all ? 'Tampilkan lima pertama' : `Lihat seluruh antrean (${queue.length})`}</button>}
        </section>}
      </> : <p>Rincian antrean belum tersedia.</p>)}

      <details className="doctor-disclosure"><summary>Riwayat konfirmasi</summary>
        {history.map((entry, index) => <p key={index}>{entry.time} · {entry.title.slice(prefix.length)}</p>)}
        {initial && <p>{initial.konfirmasi_dokter}</p>}
      </details>
    </div>
  </VisitPhone>;
}

function PatientIdentity({ patient }: { patient: Pick<Pasien,'antrean'|'nama'|'jenis'> }) {
  return <>
    <span className="doctor-number" aria-label={`Antrean ${patient.antrean}`}>{String(patient.antrean).padStart(2, '0')}</span>
    <div className="doctor-name"><strong>{patient.nama}</strong><small>{patient.jenis === 'baru' ? 'Pasien baru' : 'Kontrol'}</small></div>
  </>;
}
