'use client';
import { LobbyLink } from './lobby-link';
import { useSessionField } from '@/lib/api/resource';
import { usePathname } from 'next/navigation';
import { NumberTicker } from './ui/number-ticker';
import type { previewVisits } from '@/lib/import-visits';

export function SourceView({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '';
  const [source] = useSessionField('source', 'Data sintesis');
  const [rows] = useSessionField<ReturnType<typeof previewVisits>>('csv-rows', []);
  if (source === 'Data sintesis') return children;
  if (pathname === '/jadwal') {
    const sessions = source === 'CSV' ? [...new Set(rows.map(row => row.session))] : [];
    return <section className="panel"><h1>Jadwal dokter</h1><LobbyLink />{sessions.length ? <ul>{sessions.map(s => <li key={s}>{s}</li>)}</ul> : <p>Belum ada jadwal tersedia.</p>}</section>;
  }
  if (['/dokter/', '/jadwal/', '/k/'].some(prefix => pathname.startsWith(prefix))) return <section className="panel"><h1>Jadwal pribadi</h1><p>Belum ada jadwal pribadi dari sumber aktif.</p></section>;
  const pages: Record<string, [string, string]> = {
    '/app/dashboard': ['Dashboard', ''],
    '/app': ['Sesi praktik', ''],
    '/app/riwayat': ['Riwayat sesi', 'Sumber ini belum menyediakan arsip sesi.'],
    '/app/pesan': ['Status pesan', 'Sumber ini belum menyediakan status pesan per kunjungan.'],
    '/app/tindak-lanjut': ['Tindak lanjut pasien', 'Sumber ini belum menyediakan daftar pasien yang perlu dihubungi.'],
    '/app/sesi/s-pd-rina': ['Detail sesi', 'Sesi ini tidak tersedia dari sumber aktif.'],
    '/admin/laporan': ['Laporan dampak', 'Sumber ini belum menyediakan data dampak.'],
  };
  const page = pages[pathname];
  if (!page) return children;
  const [title, description] = page;
  const sessions = source === 'CSV' ? [...new Set(rows.map(row => row.session))] : [];
  return <section className="panel"><h1>{title}</h1>
    {description ? <p>{description}</p> : <>
      <p><NumberTicker value={sessions.length} /> sesi · <NumberTicker value={source === 'CSV' ? rows.length : 0} /> pasien</p>
      {sessions.length ? <ul>{sessions.map(session => <li key={session}>{session}</li>)}</ul> : <p>Belum ada sesi dari sumber aktif.</p>}
    </>}
  </section>;
}
