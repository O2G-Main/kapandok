'use client';
import { useSessionField } from '@/lib/api/resource';
import { usePathname } from 'next/navigation';
import { NumberTicker } from './ui/number-ticker';
import type { previewVisits } from '@/lib/import-visits';

export function SourceView({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [source] = useSessionField('source', 'Data sintesis');
  const [rows] = useSessionField<ReturnType<typeof previewVisits>>('csv-rows', []);
  if (source === 'Data sintesis' || !['/app','/app/dashboard','/app/riwayat','/app/tindak-lanjut','/app/pesan','/app/sesi/s-pd-rina'].includes(pathname)) return children;
  const sessions = source === 'CSV' ? Array.from(new Set(rows.map(r=>r.session))) : [];
  const dashboard = pathname === '/app' || pathname === '/app/dashboard';
  return <section className="panel"><h1>{dashboard ? 'Sesi praktik' : 'Aktivitas sesi'}</h1>
    {dashboard ? <><p><NumberTicker value={sessions.length} /> sesi · <NumberTicker value={source === 'CSV' ? rows.length : 0} /> pasien</p>
      <ul>{sessions.map(session=><li key={session}>{session}</li>)}</ul></> : <p>Belum ada aktivitas dari sumber ini.</p>}</section>;
}
