'use client';
import { ReportSummary } from './report-summary';
import Link from 'next/link';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts';
import { ArrowUpDown } from 'lucide-react';
import { useSnapshot } from '@/lib/api/resource';
import { desimal } from '@/lib/format';
import { Panel } from '@/components/shared';
import { ChartContainer } from '@/components/ui/chart';
export function Report() {
  const data = useSnapshot();
  const [sort, setSort] = useState<'nama' | 'rerata' | 'median' | 'lebih60' | 'menganggur'>('nama');
  const [reverse, setReverse] = useState(false);
  const [tab,setTab] = useState<'ringkasan'|'evaluasi'>('ringkasan');
  const laporan = {...data.laporan, strategi: data.laporan.strategi.map((s,i) => i === 0 ? {...s,nama:'A. Jadwal tetap · baseline sintesis'} : s)};
  const awal = laporan.strategi[0], hasil = laporan.strategi[3];
  const sorted = [...laporan.strategi].sort((a, b) => (typeof a[sort] === 'string' ? String(a[sort]).localeCompare(String(b[sort])) : Number(a[sort]) - Number(b[sort])) * (reverse ? -1 : 1));
  const columns = [{ key: 'nama', label: 'Strategi' }, { key: 'rerata', label: 'Rerata' }, { key: 'median', label: 'Median' }, { key: 'lebih60', label: '>60 mnt' }, { key: 'menganggur', label: 'Jeda dokter' }] as const;
  return <><div className="page-heading report-heading"><h1>Laporan dampak</h1></div><nav className="impact-controls" aria-label="Bagian laporan">
    <button aria-pressed={tab==='ringkasan'} onClick={()=>setTab('ringkasan')}>Ringkasan operasional</button>
    <button aria-pressed={tab==='evaluasi'} onClick={()=>setTab('evaluasi')}>Evaluasi strategi</button></nav>
    {tab==='ringkasan' ? <ReportSummary/> : <div className="bento">
    <h2 className="span12">Evaluasi {laporan.sesi} sesi sintesis</h2>
    {[{title:'Rerata tunggu pasien',before:awal.rerata,after:hasil.rerata,unit:'menit per pasien',deltaUnit:'menit'},
      {title:'Menunggu lebih dari 60 menit',before:awal.lebih60,after:hasil.lebih60,unit:'%',deltaUnit:'poin persentase'},
      {title:'Jeda dokter',before:awal.menganggur,after:hasil.menganggur,unit:'menit per sesi',deltaUnit:'menit'}].map(m=>
      <section key={m.title} className="panel span4"><h2>{m.title}</h2><p><strong>{desimal(m.before)} → {desimal(m.after)}</strong> {m.unit}</p><small>{m.after < m.before ? 'Turun' : 'Naik'} {desimal(Math.abs(m.after-m.before))} {m.deltaUnit}</small></section>)}
    <Panel title="Rerata tunggu per strategi" className="span8 report-chart" aside={<span className="badge info">{laporan.sesi} sesi</span>}><p className="muted small chart-caption">Rerata waktu pasien menunggu, dalam menit</p><ChartContainer aria-label="Rerata tunggu: jadwal tetap 35,5; reaktif ideal 15,7; reaktif realistis 27,7; KapanDok 16,8 menit"><BarChart accessibilityLayer data={laporan.strategi} margin={{ top: 32, right: 16, left: -20, bottom: 12 }}><CartesianGrid vertical={false} stroke="var(--color-outline)" strokeDasharray="4 4" /><XAxis dataKey="nama" tickFormatter={value => String(value).split('.')[0]} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-on-surface-muted)', fontSize: 14 }} /><YAxis domain={[0, 40]} ticks={[0, 10, 20, 30, 40]} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-on-surface-muted)', fontSize: 12 }} /><Bar dataKey="rerata" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} maxBarSize={70} isAnimationActive={false}><LabelList dataKey="rerata" position="top" formatter={value => desimal(Number(value))} fill="var(--color-on-surface)" /></Bar></BarChart></ChartContainer><div className="strategy-legend">{laporan.strategi.map(s => <span key={s.nama}><b>{s.nama.split('.')[0]}</b>{s.nama.split('. ')[1].replace(' (batas atas)', '')}</span>)}</div><p className="chart-foot small"><span className="legend-square" />Rerata tunggu (menit) · makin rendah makin singkat</p></Panel>
    <Panel title="Perbandingan strategi" className="span4 strategy-panel"><p className="muted small">Rerata dan median dalam menit per pasien. Jeda dokter dalam menit per sesi.</p><div className="strategy-table-wrap"><table className="strategy-table"><thead><tr>{columns.map(column => <th key={column.key} aria-sort={sort === column.key ? reverse ? 'descending' : 'ascending' : 'none'}><button onClick={() => { setReverse(sort === column.key ? !reverse : false); setSort(column.key); }}>{column.label}<ArrowUpDown /></button></th>)}</tr></thead><tbody>{sorted.map(s => <tr className={s.nama.startsWith('C.') ? 'highlight-row' : ''} key={s.nama}><td>{s.nama.replace(' (batas atas)', '')}</td><td>{desimal(s.rerata)}</td><td>{desimal(s.median)}</td><td>{desimal(s.lebih60)}%</td><td>{desimal(s.menganggur)}</td></tr>)}</tbody></table></div><div className="report-explanation"><h3>Membaca perbandingan</h3><p>B1 adalah batas atas notifikasi reaktif: semua pasien yang belum berangkat terkabari.</p><p>B2 menggambarkan kondisi realistis: sekitar 50% pasien terkabari tepat waktu.</p></div></Panel>
    <Panel title="Ada konsekuensi yang perlu diseimbangkan" className="span12 consequence" tone="warning"><div><p>Waktu dokter menganggur naik sekitar 13 menit per sesi; tinjau hasil ini bersama kebijakan pemberitahuan.</p><Link className="button secondary" href="/admin/pengaturan">Buka pengaturan</Link></div><p className="small muted">Hasil perlu divalidasi dengan data historis anonim rumah sakit. Waktu pendaftaran dan farmasi belum dimodelkan.</p></Panel>
    <Panel title="Kualitas prediksi" className="span12"><p>Jam mulai aktual berada dalam rentang prediksi pada <b>{desimal(laporan.cakupan)}%</b> dari 1.000 hari uji sintesis (target 90%). Galat absolut rerata: <b>{desimal(laporan.mae)} menit</b>.</p></Panel>
  </div>}</>;
}
