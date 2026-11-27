'use client';
import { useRef, useState } from 'react';
import { persistent } from '@/lib/api/demo';
import { csvHeader, previewVisits } from '@/lib/import-visits';
import { useWorkspace, useSessionField } from '@/lib/api/resource';
import Stepper, { Step } from './ui/Stepper';
import { Button } from './ui/button';
import { GlideSelect } from './ui/glide-select';

type ConnectorStatus = { status: string; last_sync: string | null };
export function IntegrationConsole({ initial, check }: { initial: ConnectorStatus; check: () => Promise<ConnectorStatus> }) {
  const [connector, setConnector] = useState(initial);
  const [checking, setChecking] = useState(false);
  const [errors, setErrors] = useSessionField<string[]>('connector-errors', []);
  const { data, apply, commit } = useWorkspace();
  const [source, setSource] = useSessionField('source', 'Data sintesis');
  const [preview, setPreview] = useState<ReturnType<typeof previewVisits>>([]);
  const [counts, setCounts] = useSessionField('csv-counts', { sessions: 0, visits: 0 });
  const [stage, setStage] = useState(1);
  const [notice, setNotice] = useState('');
  const [adapter, setAdapter] = useState('FHIR');
  const [connection, setConnection] = useState('');
  const [sync, setSync] = useSessionField('last-import', '');
  const [, setImported] = useSessionField<ReturnType<typeof previewVisits>>('csv-rows', []);
  const fileRef = useRef<HTMLInputElement>(null);
  const generation = useRef(0);
  const accepted = preview.filter(r => !r.errors.length);
  return <div className="integration-grid">
    <section className="panel"><h2>Sumber data saat ini</h2><p>{source} · Sinkron terakhir {(source === 'CSV' && sync) || 'belum tersedia'}</p>
      <p>{source === 'CSV' ? counts.sessions : source === 'Data sintesis' ? data.sesi.length : 0} sesi · {source === 'CSV' ? counts.visits : source === 'Data sintesis' ? data.sesi.reduce((n,s)=>n+s.pasien,0) : 0} pasien</p>
      <a href="#impor" className="button secondary">Ganti sumber</a></section>
    <section className="panel" id="impor"><h2>Upload CSV</h2><p>Gunakan data sintesis. Pratinjau hanya berlaku di browser ini.</p>
      <a download="template-kapandok.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent(csvHeader+'\r\n')}>Unduh template CSV</a>
      <Stepper step={stage} theme="light" accentColor="#2F66E0" width="100%" showFooter={false} disableStepIndicators transition="none">
        <Step title="Pilih file">
      <input ref={fileRef} aria-label="File CSV" type="file" accept=".csv,text/csv" onChange={async e => {
        const seq = ++generation.current;
        const file = e.target.files?.[0];
        setPreview([]); setNotice('');
        if (!file) return;
        try {
          if (file.size > 2_000_000) throw new Error('Ukuran maksimum 2 MB.');
          const rows = previewVisits(await file.text());
          if (generation.current === seq) { setPreview(rows); if (rows.length) setStage(2); setNotice(rows.length ? 'Periksa baris sebelum impor.' : 'File belum berisi kunjungan.'); }
        } catch (error) { if (seq === generation.current) setNotice(error instanceof Error ? error.message : 'File tidak dapat dibaca.'); }
      }} />
      </Step>
      <Step title="Validasi"><p>{accepted.length} baris valid dari {preview.length}. Baris yang ditolak tidak diimpor.</p><Button onClick={()=>setStage(3)}>Lihat pratinjau</Button></Step>
      <Step title="Pratinjau">
      <ul>{preview.map(row => <li key={row.line}>Baris {row.line} · {row.name} · {row.errors.join(', ') || 'Siap diimpor'}</li>)}</ul>
      <Button disabled={!accepted.length} onClick={() => {
        setStage(4); setImported(accepted);
        setCounts({ visits: accepted.length, sessions: new Set(accepted.map(r=>r.session)).size });
        setSource('CSV'); setSync(new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}));
        apply(`Impor lokal ${accepted.length} baris CSV`, prev=>prev); setPreview([]); setNotice('Pratinjau impor selesai.'); if (fileRef.current) fileRef.current.value='';
      }}>Impor {accepted.length} baris valid</Button></Step>
      <Step title="Impor"><p>{counts.visits} kunjungan tersimpan di sesi ini.</p></Step></Stepper>
      {stage > 1 && <Button variant="secondary" onClick={()=>{setStage(1);setPreview([]);setNotice('');}}>Pilih file lain</Button>}
      <p role="status">{notice}</p></section>
    <section className="panel"><h2>Sambung SIMRS</h2><GlideSelect ariaLabel="Adapter SIMRS" value={adapter} onChange={setAdapter} options={(persistent ? ['FHIR','CSV'] : ['FHIR','REST']).map(value=>({value,label:value}))} />
      <p>Status {connector.status} · Sinkron terakhir {connector.last_sync || 'belum tersedia'}</p>
      <Button disabled={checking} onClick={async () => {
        setChecking(true);
        try {
          if (persistent) {
            if(await commit('/integrasi/'+adapter.toLowerCase()+'/test',{})) {setConnector(await check());setConnection('Adapter dummy '+adapter+' dapat dibaca.');}
            return;
          }
          const result = await check();
          setConnector(result);
          const message = result.status === 'API tidak tersedia' ? 'Status API tidak dapat dibaca.' :
            `Status adapter ${adapter} berhasil dibaca. Pengujian koneksi ke SIMRS menunggu konektor rumah sakit.`;
          setConnection(message);
          if (result.status === 'API tidak tersedia') setErrors(old => [message, ...old].slice(0, 10));
        } catch {
          setConnection('Pemeriksaan status gagal.');
          setErrors(old => ['Pemeriksaan status gagal.', ...old].slice(0, 10));
        } finally {
          setChecking(false);
        }
      }}>{checking ? 'Memeriksa…' : 'Uji koneksi'}</Button>
      {persistent && <Button variant="secondary" onClick={async()=>{if(await commit('/integrasi/'+adapter.toLowerCase()+'/sync',{})) {setConnector(await check());setConnection('Data adapter dummy disinkronkan.');}}}>Sinkronkan</Button>}
      <p role="status">{connection}</p><details><summary>Log galat</summary>{errors.length ? <ul>{errors.map((error,i)=><li key={i}>{error}</li>)}</ul> : <p>Belum ada galat tercatat.</p>}</details></section>
    <section className="panel"><h2>Data sintesis</h2><p>Demo · Angka dampak dan akurasi berasal dari data sintesis.</p><label><input type="checkbox" checked={source==='Data sintesis'} onChange={e=>{setSource(e.target.checked?'Data sintesis':counts.visits?'CSV':'Belum dipilih');}} /> Aktifkan seed</label>{persistent && <Button variant="secondary" onClick={async()=>{if(window.confirm('Pulihkan seluruh sesi dan kunjungan demo ke kondisi awal?')) await commit('/demo/reset',{});}}>Pulihkan data demo</Button>}</section>
  </div>;
}
