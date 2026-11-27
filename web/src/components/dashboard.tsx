'use client';
import { GlideSelect } from '@/components/ui/glide-select';
import { persistent } from '@/lib/api/demo';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFollowUpQueue } from '@/lib/follow-up';
import { matchesSessionFilter, needsAttention, sessionFilters, sessionsHref } from '@/lib/session-filter';
import { WorkspaceMetric } from './workspace-metric';
import { ArrowRight, ArrowUpRight, CheckCheck, Clock3, Eye, Stethoscope } from 'lucide-react';
import { useSnapshot } from '@/lib/api/resource';
import type { Sesi } from '@/lib/types';
import { menit } from '@/lib/format';
import { Panel, StatusBadge } from '@/components/shared';
import { Button } from '@/components/ui/button';

function SesiRow({ sesi }: { sesi: Sesi }) {
  const summary = useSnapshot().ringkasan_pesan_rina;
  const content = <><div className="doctor"><h3>{sesi.dokter}</h3><small>{sesi.poli} · {sesi.jadwal} · {sesi.pasien} pasien</small></div><div><div className="session-time">{sesi.status === 'batal' ? 'Batal' : sesi.prediksi_mulai}{sesi.status !== 'batal' && <small>{sesi.rentang}</small>}</div><p className="reason">{sesi.pindah_slot ?? sesi.alasan}</p>{sesi.status === 'menunggu_konfirmasi' && <small>{sesi.konfirmasi_dokter}</small>}{sesi.id === 's-pd-rina' && <small className="row-detail">{sesi.konfirmasi_dokter} · {summary.sudah_dibaca_total} dari {summary.terkirim_total} dibaca · {summary.konfirmasi_hadir} hadir</small>}</div><StatusBadge status={sesi.status} /></>;
  return persistent || sesi.id === 's-pd-rina' ? <Link className="session-row interactive-row" href={'/app/sesi/'+sesi.id}>{content}<ArrowUpRight className="row-arrow" /></Link> : <div className="session-row">{content}</div>;
}
function DelayChart() {
  const data = useSnapshot();
  const ids = ['s-og-bambang', 's-m-lestari', 's-pd-rina', 's-a-dewi', 's-b-agus'];
  const series = ids.map(id => data.sesi.find(s => s.id === id)!);
  return <div className="delay-bars" aria-label="Keterlambatan mulai per dokter">{series.map(sesi => {
    const delay = sesi.status === 'batal' ? null : Math.max(0, menit(sesi.prediksi_mulai) - menit(sesi.jadwal.slice(0, 5)));
    return <div className="delay-bar-row" key={sesi.id}><span>{sesi.dokter.split(' ')[1]}</span><div><span style={{ width: `${delay === null ? 0 : delay / 80 * 100}%` }} /></div><b>{delay === null ? 'Batal' : `${delay} mnt`}</b></div>;
  })}</div>;
}
export function Dashboard({ status, poli }: { status?: string; poli?: string }) {
  const data = useSnapshot();
  const queue = useFollowUpQueue();
  const router = useRouter();
  const summary = data.ringkasan_pesan_rina;
  const rina = data.sesi[0];
  const clinics = [...new Set(data.sesi.map(s => s.poli))];
  const clinic = poli && clinics.includes(poli) ? poli : '';
  const filter = sessionFilters.find(option => option.value === status) ?? sessionFilters[0];
  const visible = data.sesi.filter(s => (!clinic || s.poli === clinic) && matchesSessionFilter(s.status, filter.value));
  const perhatian = visible.filter(s => needsAttention(s.status));
  const normal = visible.filter(s => !needsAttention(s.status));
  return <><div className="page-heading"><h1><span>Senin, 9 November</span>Sesi praktik</h1><div className="controls">
    <GlideSelect ariaLabel="Filter poli" value={clinic} onChange={value => router.push(sessionsHref(filter.value, value), {scroll:false})}
      icon={<Stethoscope aria-hidden="true" />} options={[{value:'', label:'Semua poli'}, ...clinics.map(label => ({value:label, label}))]} />
    <GlideSelect ariaLabel="Filter status sesi" value={filter.value} options={sessionFilters}
      onChange={value => router.push(sessionsHref(value, clinic), {scroll:false})} />
    <span className="pill updated"><Clock3 />Diperbarui {data.snapshot}</span>
    <Button asChild><Link href="/app/tindak-lanjut">Tindak lanjut pasien ({queue.total})<span className="circle"><ArrowRight /></span></Link></Button>
  </div></div><div className="bento">
    <WorkspaceMetric label="Sesi hari ini" value={data.sesi.length} note="Semua sesi praktik" href="/app" />
    <WorkspaceMetric label="Pasien terjadwal" value={data.sesi.reduce((n, s) => n + s.pasien, 0)} note={`Di ${clinics.length} poli`} />
    <WorkspaceMetric label="Menunggu konfirmasi dokter" value={data.sesi.filter(s => s.status === 'menunggu_konfirmasi').length} note="Lihat sesi yang menunggu jawaban" href={sessionsHref('menunggu_konfirmasi')} />
    <WorkspaceMetric label="Perlu tindak lanjut" value={queue.total} note={`${queue.jadwal_ulang.length} minta jadwal ulang · ${queue.terkirim.length} belum membaca`} href="/app/tindak-lanjut" />
    <Panel title={filter.value ? filter.label : "Perlu perhatian"} tone="warning" className={filter.value || clinic ? "span12" : "span8"} id="perhatian" aside={<small>{perhatian.length} dari {data.sesi.length} sesi</small>}>{perhatian.length ? perhatian.map(sesi => <SesiRow key={sesi.id} sesi={sesi} />) : <p className="empty">Tidak ada sesi yang memerlukan perhatian di poli ini.</p>}</Panel>
    {!filter.value && !clinic && <Panel title="Sorotan sesi dr. Rina" className="span4 alt" aside={<Link className="icon-button" aria-label="Buka sesi dr. Rina" href="/app/sesi/s-pd-rina"><ArrowUpRight /></Link>}><p className="muted small">dr. Rina Setyaningsih, mulai diperkirakan</p><div className="time-line"><span className="display-time">{rina.prediksi_mulai}</span><span className="badge primary"><ArrowUpRight />75 mnt</span></div><p className="small muted">Rentang {rina.rentang} · {rina.konfirmasi_dokter}</p><hr /><p><span className="metric">{summary.konfirmasi_hadir}</span><span className="small muted"> dari {rina.pasien} pasien konfirmasi hadir</span></p><div className="tags"><span className="badge info"><Eye />{summary.sudah_dibaca_total} dibaca</span><span className="badge neutral">{summary.belum_dibaca} belum dibaca</span><Link className="badge warning" href="/app/tindak-lanjut?jenis=jadwal_ulang">{queue.jadwal_ulang.length} jadwal ulang</Link></div></Panel>}
    {!filter.value && !clinic && <Panel title="Keterlambatan mulai per dokter" className="span7"><DelayChart /></Panel>}
    {!filter.value && <Panel title="Berjalan normal" tone="success" className={clinic ? "span12" : "span5"} aside={<small>{normal.length} sesi</small>}>{normal.length ? normal.map(sesi => <div key={sesi.id} className="normal-row"><div className="doctor"><h3>{sesi.dokter}</h3><small>{sesi.poli} · {sesi.pasien} pasien</small>{sesi.status === 'tepat_waktu' && <small>{sesi.prediksi_mulai} ({sesi.rentang})</small>}</div><StatusBadge status={sesi.status} label={sesi.status === 'berjalan' ? `Sudah mulai ${sesi.prediksi_mulai}` : undefined} /></div>) : <p className="empty">Belum ada sesi berjalan normal di poli ini.</p>}<p className="normal-note"><CheckCheck />Informasi sesi diperbarui dari sinyal rumah sakit.</p></Panel>}
  </div></>;
}
