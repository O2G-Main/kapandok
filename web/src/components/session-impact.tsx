'use client';

import { useEffect, useState } from 'react';
import graph from '@/data/dampak-sintesis.json';
import Link from 'next/link';
import { GitBranch, ArrowRight } from 'lucide-react';
import { readApi } from '@/lib/api/demo';
import { useSessionField, useWorkspace } from '@/lib/api/resource';
import './session-impact.css';

type Snapshot = 'sebelum' | 'sesudah';
type Visit = {
  kode_booking: string; nama: string; antrean: number; layanan: string; respons_awal: string;
  jam_datang_awal: string; jam_datang: string; saran_berangkat: string; saran_berangkat_awal: string;
  perkiraan_dipanggil: string; perlu_kabar: boolean; terdampak: boolean; sudah_dikabari: boolean;
};
type Impact = {
  sesi_id: string; snapshot: Snapshot; alasan: string; dokter: string; mulai: string;
  ambang_menit: number; kunjungan: Visit[];
};
const questions = [
  'Mengapa sesi dr. Rina bergeser?', 'Siapa yang sudah dilayani?', 'Siapa yang perlu dikabari?',
];

function Evidence({ assistant, compact }: { assistant: boolean; compact: boolean }) {
  const { role } = useWorkspace();
  const [selected, select] = useSessionField<Snapshot>('dampak-rina', 'sesudah');
  const snapshot = compact ? 'sesudah' : selected;
  const [question, ask] = useState(assistant ? -1 : 2);
  const [record, setRecord] = useState<{snapshot: Snapshot; result?: Impact; error?: string}>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_READONLY_SNAPSHOT === '1') return;
    let active = true;
    readApi<Impact>('/sesi/s-pd-rina/dampak?snapshot=' + snapshot, role)
      .then(result => { if (active) setRecord({snapshot, result}); })
      .catch(() => { if (active) setRecord({snapshot, error: 'Data penelusuran lokal belum tersedia.'}); });
    return () => { active = false; };
  }, [role, snapshot, attempt]);
  const loaded = record?.snapshot === snapshot ? record : undefined;
  const data = process.env.NEXT_PUBLIC_READONLY_SNAPSHOT === '1' ? graph[snapshot] : loaded?.result;
  const visits = data?.kunjungan ?? [];
  const pending = visits.filter(v => v.perlu_kabar);
  const served = visits.filter(v => v.layanan === 'dilayani');
  const rows = question === 1 ? served : question === 2 ? pending : visits;
  if (compact) {
    const affected = visits.filter(v => v.terdampak);
    return <section className="impact-card"><h2>Contoh revisi sesi dr. Rina</h2>
      <p>9 November 2026 · Snapshot sintesis · Konfirmasi +30 menit</p>
      {data ? <p><b>{affected.filter(v => v.sudah_dikabari).length} dari {affected.length}</b> kunjungan terdampak sudah dikabari.
        {' '}<b>{pending.length}</b> masih perlu dikabari. {visits.filter(v => v.layanan === 'jadwal_ulang').length} meminta jadwal ulang.</p>
        : <p role="status">{loaded?.error ?? 'Memuat bukti sesi…'}</p>}
      <Link className="button secondary" href="/app/sesi/s-pd-rina?tab=dampak">Telusuri perubahan</Link>
    </section>;
  }
  return <section className="impact-card" aria-label="Dampak perubahan jadwal">
    <h2><GitBranch size={20}/> Dampak perubahan jadwal</h2>
    <p>Snapshot sintesis · Poliklinik Penyakit Dalam</p>
    <div className="impact-controls" aria-label="Snapshot kejadian">
      {(['sebelum','sesudah'] as const).map(s => <button type="button" key={s} aria-pressed={s === snapshot}
        onClick={() => select(s)}>{s === 'sebelum' ? 'Sebelum perubahan' : 'Setelah konfirmasi +30 menit'}</button>)}
    </div>
    {assistant && <div className="impact-controls">{questions.map((q,i) =>
      <button key={q} aria-pressed={question === i} onClick={() => ask(i)}>{q}</button>)}</div>}
    {loaded?.error ? <p role="status">{loaded.error} <button onClick={() => retry(attempt+1)}>Coba lagi</button></p>
      : !data ? <p role="status">Memuat bukti sesi…</p>
      : (!assistant || question >= 0) && <>
        <div className="impact-path"><b>Dokter tertahan</b><ArrowRight/><span>{data.dokter}</span><ArrowRight/><b>Sesi {data.mulai}</b></div>
        <p>{data.alasan}. {snapshot === 'sesudah' ? 'Dokter mengonfirmasi tambahan 30 menit.' : 'Perubahan 30 menit belum diterapkan.'}</p>
        {!assistant && <div className="impact-controls">{[[2, 'Perlu kabar', pending.length], [1, 'Sudah dilayani', served.length], [0,'Semua kunjungan', visits.length]].map(([i,title,n]) =>
          <button key={i} aria-pressed={question === i} onClick={() => ask(Number(i))}>{title} ({n})</button>)}</div>}
        {(!assistant || question !== 0) && <>
          <p>{question === 2 ? `${pending.length} pasien perlu dikabari. Ambang perubahan jam datang ${data.ambang_menit} menit.`
            : question === 1 ? (served.length ? `${served.length} pasien telah dilayani.` : 'Belum ada pasien poli yang dilayani pada snapshot ini.')
            : `${visits.length} kunjungan pada sesi ini.`}</p>
          {rows.length > 0 && <div className="impact-table"><table><thead><tr>
            <th>Pasien</th><th>Jam datang</th><th>Berangkat</th><th>Dipanggil</th><th>Kabar perubahan</th>
          </tr></thead><tbody>{rows.map(v => <tr key={v.kode_booking}>
            <td><details><summary>{v.nama}</summary><p>Bukti kunjungan {v.kode_booking}: saran berangkat {v.saran_berangkat_awal} → {v.saran_berangkat}, tiba {v.jam_datang}, dipanggil {v.perkiraan_dipanggil}.</p></details><small>No. {v.antrean} · {v.kode_booking}</small><small>{v.layanan.replace('_',' ')} · respons awal: {v.respons_awal.replace('_',' ')}</small></td>
            <td>{v.jam_datang_awal} → {v.jam_datang}</td><td>{v.saran_berangkat_awal} → {v.saran_berangkat}</td>
            <td>{v.perkiraan_dipanggil}</td><td>{v.perlu_kabar ? 'Perlu dikabari' : v.sudah_dikabari ? 'Sudah dikabari' : 'Tidak diperlukan'}</td>
          </tr>)}</tbody></table></div>}
        </>}
        <small>Sumber bukti: {data.sesi_id} · snapshot {data.snapshot}</small>
      </>}
  </section>;
}

export function SessionImpact({ assistant = false, compact = false }: { assistant?: boolean; compact?: boolean }) {
  return process.env.NEXT_PUBLIC_GRAPH_DEMO === '1' ? <Evidence assistant={assistant} compact={compact}/> : null;
}
