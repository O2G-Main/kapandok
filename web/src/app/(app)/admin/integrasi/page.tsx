import { getIntegrations } from '@/lib/api/client';

export const metadata = { title: 'Integrasi' };

export default async function Page() {
  const sources = await getIntegrations();
  return <>
    <div className="page-heading"><h1>Integrasi</h1></div>
    <section className="panel">
      <h2>SIMRS</h2>
      {sources === null ? <p role="status">Status konektor tidak dapat dimuat. Coba muat ulang halaman.</p>
        : sources.map(source => <dl key={source.id} className="grid gap-3">
          <div><dt>Status</dt><dd>{source.status === 'fixture' ? 'Data simulasi' : source.status}</dd></div>
          <div><dt>Sinkron terakhir</dt><dd>{source.last_sync ?? 'Belum ada sinkronisasi'}</dd></div>
          <div><dt>Latensi</dt><dd>{source.latency_ms === null ? 'Belum diukur' : `${source.latency_ms} ms`}</dd></div>
        </dl>)}
      <p>Uji koneksi dan log galat tersedia setelah adapter SIMRS terpasang.</p>
    </section>
  </>;
}
