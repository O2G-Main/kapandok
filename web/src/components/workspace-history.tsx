'use client';
import { useWorkspace } from '@/lib/api/resource';
import { StatusBadge } from './shared';

export function WorkspaceHistory({ messages = false }: { messages?: boolean }) {
  const { data, log } = useWorkspace();
  return <section className="panel"><h1>{messages ? 'Status pesan' : 'Log aktivitas'}</h1>
    {messages && <p className="muted">Status terbaru per kunjungan pada sesi {data.sesi[0].dokter}.</p>}
    {messages ? <ul>{data.antrean_rina.map(p => <li className="directory-row" key={p.kode_booking}><b>{p.nama}</b><span>{p.kode_booking}</span><StatusBadge status={p.status_pesan} /></li>)}</ul>
      : log.length ? <ol>{log.map((item, i) => <li className="directory-row" key={i}><time>{item.time}</time>{item.title}</li>)}</ol> : <p>Belum ada perubahan dalam sesi ini.</p>}
  </section>;
}
