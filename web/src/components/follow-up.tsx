'use client';
import { persistent } from '@/lib/api/demo';
import { RubberSegment } from '@/components/ui/rubber-segment';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, CheckCheck, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useFollowUpQueue } from '@/lib/follow-up';
import { useSnapshot } from '@/lib/api/resource';
import { Panel, StatusBadge } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { DemoAction } from '@/components/demo-action';

export function FollowUp({ filter }: { filter: 'jadwal_ulang' | 'terkirim' }) {
  const data = useSnapshot();
  const queue = useFollowUpQueue();
  const router = useRouter();
  const [selected, setSelected] = useState('');
  const rows = queue[filter];
  return <><div className="page-heading"><div><h1>Tindak lanjut pasien</h1><p className="overview-subtitle">Tangani permintaan jadwal ulang dan pasien yang belum membaca pesan.</p></div></div>
    <Panel title="Pasien yang perlu dihubungi" aside={<small>{queue.total} pasien menunggu tindak lanjut</small>}><RubberSegment aria-label="Jenis tindak lanjut" value={filter} onChange={value => { setSelected(''); router.push('/app/tindak-lanjut?jenis=' + value, {scroll:false}); }} items={[{value:'jadwal_ulang',label:'Minta jadwal ulang'}, {value:'terkirim',label:'Belum membaca'}].map(item => ({ ...item, label: `${item.label} (${item.value === 'jadwal_ulang' ? queue.jadwal_ulang.length : queue.terkirim.length})` }))} />
      {rows.map(p => <article className="followup-row" key={p.kode_booking}><div><h2>{p.nama}</h2><p className="muted">{p.kode_booking} · Antrean {p.antrean} · {data.sesi.find(s=>s.id===queue.session(p.kode_booking))?.dokter}</p><StatusBadge status={p.status_pesan} /></div><div className="form-actions"><Link className="button secondary" href={`/app/sesi/${queue.session(p.kode_booking)}?q=${p.kode_booking}`}>Buka pasien<ArrowUpRight /></Link><Button onClick={() => setSelected(selected === p.kode_booking ? '' : p.kode_booking)}>Tinjau tindak lanjut</Button></div>
        {selected === p.kode_booking && <div className="followup-review"><p>{filter === 'jadwal_ulang' ? 'Hubungi pasien untuk menyepakati salah satu slot berikut sebelum menandai selesai.' : 'Pastikan pasien sudah menerima informasi jam datang sebelum menandai selesai.'}</p>{filter === 'jadwal_ulang' && <ul>{data.asisten.analisis.slot.map(slot => <li key={slot.id}>{slot.hari}, {slot.jam} · {slot.catatan}</li>)}</ul>}<DemoAction title="Hubungi pasien" message="Nomor telepon tidak ditampilkan pada data contoh. Pada aplikasi operasional, petugas menghubungi nomor terdaftar pasien.">Hubungi pasien</DemoAction><Button variant="secondary" onClick={() => { queue.complete(p.kode_booking); setSelected(''); }}><CheckCheck />Tandai selesai</Button></div>}
      </article>)}
      {rows.length === 0 && <div className="empty" role="status"><h2>Tindak lanjut pada daftar ini selesai</h2>{!persistent && <><p>Perubahan hanya berlaku selama sesi ini.</p><Button variant="secondary" onClick={queue.reset}><RotateCcw />Atur ulang</Button></>}</div>}
    </Panel><p className="small muted table-note">Menandai selesai tidak mengubah booking atau mengirim pesan.</p></>;
}
