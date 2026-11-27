'use client';
import Link from 'next/link';
import SwipeToast from './ui/SwipeToast';
import { useState } from 'react';
import { PhoneFrame } from './phone-frame';
import { useSessionField, useWorkspace } from '@/lib/api/resource';
import { RubberSegment } from './ui/rubber-segment';
import { Button } from './ui/button';

export function PhoneNotifications() {
  const { data, apply } = useWorkspace();
  const [role, setRole] = useState('dokter');
  const [dismissed, setDismissed] = useState(false);

  const [source] = useSessionField('source', 'Data sintesis');
  const [feedback, setFeedback] = useState('');
  if (source !== 'Data sintesis') return <p>Belum ada notifikasi dari sumber aktif.</p>;
  const doctor = role === 'dokter';
  const rina = data.sesi[0], sri = data.antrean_rina.find(p => p.kode_booking === 'KD-4812')!;
  const link = doctor ? `/dokter/${rina.id}` : `/k/${sri.kode_booking}`;
  return <section><h2>Pesan perubahan jadwal</h2>
    <RubberSegment aria-label="Penerima pesan" items={[{value:'dokter',label:'Dokter'},{value:'pasien',label:'Pasien'}]} value={role} onChange={r=>{setRole(r);setDismissed(false);setFeedback('');}} />
    <PhoneFrame><h2>WhatsApp</h2>{dismissed ? <Button onClick={()=>setDismissed(false)}>Tampilkan pesan</Button> :
      <div key={role}><SwipeToast inline duration={0} title="Pesan baru dari KapanDok" description={doctor ? 'Konfirmasi jam mulai' : 'Jam datang Anda diperbarui'} background="var(--color-primary-soft)" color="var(--color-on-surface)" onClose={()=>setDismissed(true)} />
        <div className="demo-chat-bubble"><b>KapanDok</b><p>{doctor ? `Praktik diperkirakan mulai ${rina.prediksi_mulai} WIB. Mohon konfirmasi jadwal Anda. Kode sesi ${rina.id.toUpperCase()}.` : `${sri.nama}, perkiraan mulai praktik ${rina.prediksi_mulai} WIB. Berangkat pukul ${sri.saran_berangkat}, tiba di poli ${sri.jam_datang}, dan perkiraan dipanggil ${sri.perkiraan_dipanggil}.`}</p>
        <Link className="button primary" href={link}>{doctor ? 'Buka sesi hari ini' : 'Buka jam datang'}</Link>
        {!doctor && <Button variant="secondary" onClick={() => {setFeedback('Konfirmasi hadir tercatat.');apply(`Konfirmasi hadir ${sri.kode_booking}`, prev=>({...prev,antrean_rina:prev.antrean_rina.map(p=>p.kode_booking===sri.kode_booking?{...p,status_pesan:'hadir'}:p)}));}}>Hadir</Button>}
        {!doctor && <Link className="button secondary" href={link + '/jadwal-ulang'}>Jadwal ulang</Link>}
        <p role="status">{feedback}</p>
      </div></div>}</PhoneFrame></section>;
}
