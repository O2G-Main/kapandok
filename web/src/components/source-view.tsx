'use client';
import { useSessionField } from '@/lib/api/resource';
import { usePathname } from 'next/navigation';
import { NumberTicker } from './ui/number-ticker';
import type { previewVisits } from '@/lib/import-visits';

export function SourceView({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [source] = useSessionField('source', 'Data sintesis');
  const [rows] = useSessionField<ReturnType<typeof previewVisits>>('csv-rows', []);
  if (source === 'Data sintesis') return children;
  if (pathname === '/jadwal') {
    const sessions = source === 'CSV' ? [...new Set(rows.map(row => row.session))] : [];
    return <section className="panel"><h1>Jadwal dokter</h1>{sessions.length ? <ul>{sessions.map(s => <li key={s}>{s}</li>)}</ul> : <p>Belum ada jadwal tersedia.</p>}</section>;
  }
  if (['/dokter/', '/jadwal/', '/k/'].some(prefix => pathname.startsWith(prefix))) return <section className="panel"><h1>Jadwal pribadi</h1><p>Belum ada jadwal pribadi dari sumber aktif.</p></section>;
  if (!['/app','/app/dashboard','/app/riwayat','/app/tindak-lanjut','/app/pesan','/admin/laporan','/app/sesi/s-pd-rina'].includes(pathname)) return children;
  const sessions = source === 'CSV' ? Array.from(new Set(rows.map(r=>r.session))) : [];
  const dashboard = pathname === '/app' || pathname === '/app/dashboard';
  return <section className="panel"><h1>{dashboard ? 'Sesi praktik' : 'Aktivitas sesi'}</h1>
    {dashboard ? <><p><NumberTicker value={sessions.length} /> sesi · <NumberTicker value={source === 'CSV' ? rows.length : 0} /> pasien</p>
      <ul>{sessions.map(session=><li key={session}>{session}</li>)}</ul></> : <p>Belum ada aktivitas dari sumber ini.</p>}</section>;
}
