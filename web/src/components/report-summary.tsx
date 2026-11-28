'use client';

import { useSearchParams } from 'next/navigation';
import { publicSnapshot, snapshotReport } from '@/lib/public-report';
import { persistent } from '@/lib/api/demo';
import { useApiResource } from '@/lib/api/resource';
import { desimal } from '@/lib/format';
import { HistoryDatePicker } from './history-date-picker';
import { SessionImpact } from './session-impact';
import { Panel } from './shared';
import { GlideSelect } from './ui/glide-select';

type Measures = { terukur: number; sebelum: number | null; sesudah: number | null; selisih: number | null; lebih_60: number };
type Summary = { tersedia: {awal: string | null; akhir: string | null; poli: string[] | null};
  periode: {tanggal_awal: string | null; tanggal_akhir: string | null; poli: string | null};
  ringkasan: Measures; harian: (Measures & { tanggal: string })[] };

const fmt = (value: number | null) => value === null ? 'Belum terukur' : desimal(value);
const change = (value: number | null) => value === null ? 'Belum terukur' :
  value === 0 ? 'Tetap' : (value < 0 ? 'Turun ' : 'Naik ') + fmt(Math.abs(value)) + ' menit';

export function ReportSummary() {
  const query = useSearchParams();
  const filters = new URLSearchParams();
  for (const key of ['tanggal_awal','tanggal_akhir','poli']) {
    const value = query?.get(key);
    if (value) filters.set(key,value);
  }
  const remote = useApiResource<Summary>('/laporan/ringkasan?' + filters.toString());
  const {data,error} = publicSnapshot ? snapshotReport(filters) : remote;
  function update(key?: string,value?: string) {
    if (key && value) filters.set(key,value);
    else if (key) filters.delete(key);
    const search = key ? filters.toString() : '';
    window.history.replaceState(null,'',window.location.pathname + (search ? '?' + search : ''));
  }
  const total = data?.ringkasan;
  return <div className="bento">
    <Panel title="Waktu tunggu selama periode terpilih" className="span12">
      {!persistent && !publicSnapshot ? <p>Riwayat per periode tersedia pada demo PostgreSQL. Buka Evaluasi strategi untuk melihat hasil uji sintesis.</p>
       : error ? <p role="alert">{error} <button onClick={()=>update()}>Atur ulang filter</button></p>
       : !data ? <p role="status">Memuat riwayat kunjungan…</p> : <>
        <p>Riwayat sintesis · Kunjungan dengan pengamatan sebelum dan sesudah.</p>
        <div className="impact-controls">
          {data.tersedia.awal && data.periode.tanggal_awal && data.periode.tanggal_akhir && <>
            <HistoryDatePicker label="Dari tanggal" earliest={data.tersedia.awal} value={data.periode.tanggal_awal} onChange={day=>update('tanggal_awal',day)}/>
            <HistoryDatePicker label="Sampai tanggal" earliest={data.tersedia.awal} value={data.periode.tanggal_akhir} onChange={day=>update('tanggal_akhir',day)}/>
          </>}
          <GlideSelect ariaLabel="Filter poli" value={data.periode.poli ?? ''} options={[{value:'',label:'Semua poli'},...(data.tersedia.poli ?? []).map(label=>({value:label,label}))]} onChange={value=>update('poli',value)}/>
          {filters.size > 0 && <button onClick={()=>update()}>Atur ulang filter</button>}
        </div>
        {!total?.terukur ? <p>Belum ada kunjungan terukur.</p> : <>
          <div className="impact-path"><strong>{total.terukur} kunjungan terukur</strong><span>·</span>
            <b>{fmt(total.sebelum)} → {fmt(total.sesudah)} menit per pasien</b><span>· {change(total.selisih)}</span></div>
          <p>Menunggu lebih dari 60 menit setelah penyesuaian: <b>{total.lebih_60} dari {total.terukur}</b> ({fmt(100*total.lebih_60/total.terukur)}%).</p>
          <div className="impact-table" tabIndex={0} aria-label="Riwayat harian">
          <table><caption>Waktu tunggu per hari dalam menit per pasien</caption>
            <thead><tr>{['Tanggal','Kunjungan terukur','Sebelum','Sesudah','Selisih','Lebih dari 60 menit'].map(h=><th key={h}>{h}</th>)}</tr></thead>
            <tbody>{data.harian.map(row=><tr key={row.tanggal}><th>{row.tanggal}</th><td>{row.terukur}</td>
              <td>{fmt(row.sebelum)}</td><td>{fmt(row.sesudah)}</td><td>{change(row.selisih)}</td><td>{row.lebih_60} dari {row.terukur}</td></tr>)}</tbody>
          </table></div></>}
        </>}
    </Panel>
    <SessionImpact compact/>
    <Panel title="Kabar sebelum saran berangkat" className="span12"><strong>Belum terukur</strong>
      <p>Pengukuran membutuhkan waktu penerimaan kabar revisi dan saran berangkat yang diketahui pasien sebelum revisi tersebut.</p>
    </Panel>
  </div>;
}
