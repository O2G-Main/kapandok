'use client';
import { persistent } from '@/lib/api/demo';
import type { Sesi } from '@/lib/types';
import { HistoryDatePicker } from './history-date-picker';
import { GlideSelect } from '@/components/ui/glide-select';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Pencil, RotateCcw, Plus, Search, X } from 'lucide-react';
import { useSessionField, useWorkspace, useSnapshot, useApiResource } from '@/lib/api/resource';
import { Button } from '@/components/ui/button';
import { Panel, StatusBadge } from '@/components/shared';

function Heading({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return <div className="page-heading"><div><h1>{title}</h1><p className="overview-subtitle">{description}</p></div>{children}</div>;
}

type RecordItem = { id: string; nama: string; detail: string; aktif: boolean };
export function Directory({ kind }: { kind: 'dokter' | 'poli' | 'pengguna' }) {
  const data = useSnapshot();
  const title = { dokter: 'Dokter', poli: 'Poli', pengguna: 'Pengguna' }[kind];
  const initial: RecordItem[] = kind === 'pengguna' ? data.administrasi.pengguna.map(p => ({ id: p.id, nama: p.nama, detail: p.peran, aktif: true })) : data.sesi.map(s => ({ id: s.id, nama: kind === 'dokter' ? s.dokter : s.poli, detail: kind === 'dokter' ? s.poli : s.dokter, aktif: true }));
  const [records, setRecords] = useSessionField('directory-' + kind, initial);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [notice, setNotice] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = records.filter(r => `${r.nama} ${r.detail}`.toLowerCase().includes(query.toLowerCase()));
  function edit(record: RecordItem | null) { setEditing(record); dialog.current?.querySelector('form')?.reset(); dialog.current?.showModal(); }
  return <><Heading title={title} description={kind === 'dokter' ? 'Daftar dokter dan poli tempat praktik.' : kind === 'poli' ? 'Atur layanan poli dan dokter penanggung jawab.' : 'Kelola akses petugas poli dan administrator rumah sakit.'}>{kind === 'dokter' ? <Link className="button primary" href="/admin/dokter/baru">Tambah dokter</Link> : <Button onClick={() => edit(null)}><Plus />Tambah {kind}</Button>}</Heading>
    <Panel title={`Daftar ${kind}`} aside={<small>{records.filter(r => r.aktif).length} aktif dari {records.length}</small>}><label className="search management-search"><Search /><input aria-label={`Cari ${kind}`} placeholder={`Cari ${kind}`} value={query} onChange={e => setQuery(e.target.value)} /></label>
      <div className="directory-list">{shown.map(r => <article className="directory-row" key={r.id}><span className="directory-avatar">{r.nama.replace('dr. ', '').slice(0, 1)}</span><div className="directory-name"><h3>{kind === 'dokter' ? <Link href={`/admin/dokter/${r.id}`}>{r.nama}</Link> : r.nama}</h3><p className="muted">{r.detail}</p></div><span className={`badge ${r.aktif ? 'success' : 'neutral'}`}>{r.aktif ? 'Aktif' : 'Nonaktif'}</span>{kind === 'dokter' ? <Link className="button secondary" href={`/admin/dokter/${r.id}/ubah`}>Ubah</Link> : <Button variant="secondary" onClick={() => edit(r)} aria-label={`Ubah ${r.nama}`}><Pencil />Ubah</Button>}</article>)}</div>
      {!shown.length && <div className="empty"><h2>Tidak ada hasil</h2><p>Coba kata pencarian lain.</p><Button variant="secondary" onClick={() => setQuery('')}>Hapus pencarian</Button></div>}
    </Panel><p className="save-notice" role="status">{notice}</p>
    <dialog className="dialog" ref={dialog} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}><div className="dialog-head"><h2>{editing ? 'Ubah' : 'Tambah'} {kind}</h2><button className="icon-button" aria-label="Tutup formulir" onClick={() => dialog.current?.close()}><X /></button></div>
      <form key={editing?.id ?? 'new'} className="management-form" onSubmit={e => { e.preventDefault(); const fields = new FormData(e.currentTarget); const nama = String(fields.get('nama')).trim(); const detail = String(fields.get('detail')).trim(); if (!nama || !detail) return; const item = { id: editing?.id ?? crypto.randomUUID(), nama, detail, aktif: fields.get('aktif') === 'on' }; setRecords(old => editing ? old.map(r => r.id === item.id ? item : r) : [...old, item]); setNotice(`${nama} berhasil disimpan pada sesi tampilan ini.`); dialog.current?.close(); }}>
        <label>Nama {kind}<input name="nama" defaultValue={editing?.nama ?? ''} required maxLength={100} /></label>
        <div className="management-detail-field"><label htmlFor={kind === 'poli' ? 'directory-detail' : undefined}>{kind === 'pengguna' ? 'Peran' : kind === 'dokter' ? 'Poli' : 'Dokter penanggung jawab'}</label>{kind === 'pengguna' ? <GlideSelect name="detail" ariaLabel="Peran" defaultValue={editing?.detail ?? 'Petugas poli'} options={['Petugas poli', 'Admin RS'].map(label => ({ value: label, label }))} /> : kind === 'dokter' ? <GlideSelect name="detail" ariaLabel="Poli" defaultValue={editing?.detail ?? data.sesi[0].poli} options={data.sesi.map(s => ({ value: s.poli, label: s.poli }))} /> : <input id="directory-detail" name="detail" defaultValue={editing?.detail ?? ''} required maxLength={100} />}</div>
        <label className="check-field"><input type="checkbox" name="aktif" defaultChecked={editing?.aktif ?? true} />Aktif</label><Button type="submit"><Check />Simpan</Button>
      </form>
    </dialog>
  </>;
}

export function PracticeSchedule() {
  const { data, apply } = useWorkspace();
  const [rows, setRows] = useState(data.sesi.map(s => ({ ...s, mulai: s.jadwal.slice(0, 5).replace('.', ':'), selesai: s.jadwal.slice(6).replace('.', ':') })));
  const [notice, setNotice] = useState('');
  return <><Heading title="Jadwal praktik" description="Atur jam praktik dokter untuk Senin, 9 November 2026." /><form onSubmit={e => { e.preventDefault();
    if (rows.some(row => row.selesai <= row.mulai)) {
      setNotice('Jam selesai harus sesudah jam mulai.');
      return;
    }
    apply('Jadwal praktik diperbarui', prev => ({
      ...prev, sesi: prev.sesi.map(session => {
        const row = rows.find(r => r.id === session.id);
        return row ? { ...session, jadwal: row.mulai.replace(':', '.') + '-' + row.selesai.replace(':', '.') } : session;
      }),
    }));
    setNotice('Jadwal berhasil disimpan pada sesi tampilan ini.'); }}><Panel title="Jadwal Senin" aside={<small>{rows.length} dokter</small>}><div className="schedule-rows">{rows.map((r, i) => <div className="schedule-row" key={r.id}><div><h3>{r.dokter}</h3><p className="muted">Poli {r.poli} · {r.pasien} pasien terjadwal</p></div><label>Mulai<input aria-label={`Mulai ${r.dokter}`} type="time" required value={r.mulai} max={r.selesai} onChange={e => { setNotice(''); setRows(old => old.map((v, n) => n === i ? { ...v, mulai: e.target.value } : v)); }} /></label><label>Selesai<input aria-label={`Selesai ${r.dokter}`} type="time" required value={r.selesai} min={r.mulai} onChange={e => { setNotice(''); setRows(old => old.map((v, n) => n === i ? { ...v, selesai: e.target.value } : v)); }} /></label></div>)}</div><div className="form-actions"><Button type="submit"><Check />Simpan jadwal</Button></div></Panel></form><p className="save-notice" role="status">{notice}</p></>;
}

export function Settings() {
  const { data, apply, commit } = useWorkspace();
  const [defaults] = useState(data.administrasi.pengaturan);
  const [values, setValues] = useState(data.administrasi.pengaturan);
  const [notice, setNotice] = useState('');
  const fields = [{ key: 'ambang_rentang' as const, label: 'Rentang prediksi perlu konfirmasi', note: 'Minta dokter mengonfirmasi bila rentang prediksi melebihi ambang ini.' }, { key: 'ambang_perubahan' as const, label: 'Perubahan jam untuk notifikasi', note: 'Beri kabar pasien ketika perubahan jam mencapai ambang ini.' }, { key: 'batas_konfirmasi' as const, label: 'Batas tunggu konfirmasi dokter', note: 'Petugas mengambil tindak lanjut jika dokter belum merespons.' }];
  return <><Heading title="Pengaturan" description="Tetapkan kapan sistem meminta konfirmasi dan memberi kabar pasien." /><form className="settings-layout" onSubmit={async e => { e.preventDefault(); if (persistent) {if (await commit('/pengaturan',values,'PUT')) setNotice('Pengaturan tersimpan.'); return;} apply('Pengaturan diperbarui', prev => ({ ...prev, administrasi: { ...prev.administrasi, pengaturan: values } })); setNotice('Pengaturan disimpan untuk sesi ini.'); }}><Panel title="Konfirmasi dan pemberitahuan">{fields.map(field => <div className="setting-row" key={field.key}><label htmlFor={field.key}><b>{field.label}</b><span>{field.note}</span></label><div><input id={field.key} type="number" min={1} max={120} required value={values[field.key]} onChange={e => { setNotice(''); setValues({ ...values, [field.key]: Number(e.target.value) }); }} /><span>menit</span></div></div>)}<div className="form-actions"><Button type="submit"><Check />Simpan pengaturan</Button><Button type="button" variant="secondary" onClick={() => { setValues(defaults); setNotice('Nilai awal dipulihkan.'); }}><RotateCcw />Kembalikan nilai awal</Button></div></Panel><Panel title="Tetap dalam kendali petugas" className="alt"><p>Prediksi merupakan perkiraan. Petugas dapat memantau konfirmasi dokter dan respons pasien sebelum menindaklanjuti perubahan sesi.</p><Link className="overview-link" href="/app/sesi/s-pd-rina">Buka sesi dr. Rina<ArrowUpRight /></Link></Panel></form><p className="save-notice" role="status">{notice}</p></>;
}

export function History() {
  const data = useSnapshot();
  const [date, setDate] = useState(data.administrasi.tanggal);
  const history = useApiResource<{sesi:Sesi}[]>('/sesi/hari-ini?tanggal='+date);
  const shown = persistent ? (history.data ?? []).map(s=>s.sesi) : date === data.administrasi.tanggal ? data.sesi : [];
  return <>{history.error && <p role="alert">{history.error}</p>}<Heading title="Riwayat sesi" description="Telusuri jadwal, estimasi mulai, dan status sesi berdasarkan tanggal."><HistoryDatePicker earliest={persistent ? '2026-10-10' : data.administrasi.tanggal} value={date} onChange={setDate} /></Heading><Panel title="Sesi tersimpan" aside={<small>{shown.length} sesi</small>}>{shown.length ? shown.map(s => <div className="history-row" key={s.id}><div><h3>{s.dokter}</h3><p className="muted">{s.poli} · Jadwal {s.jadwal}</p></div><div><small>{s.status === 'berjalan' ? 'Mulai aktual' : 'Perkiraan mulai'}</small><p>{s.status === 'batal' ? 'Dibatalkan' : s.prediksi_mulai}</p></div><StatusBadge status={s.status} />{s.id === 's-pd-rina' && <Link className="button secondary" href="/app/sesi/s-pd-rina">Detail sesi<ArrowUpRight /></Link>}</div>) : <div className="empty"><h2>Belum ada sesi pada tanggal ini</h2><p>Pilih tanggal lain untuk melihat riwayat.</p><Button variant="secondary" onClick={() => setDate(data.administrasi.tanggal)}>Lihat 9 November 2026</Button></div>}</Panel></>;
}
