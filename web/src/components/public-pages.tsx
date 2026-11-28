'use client';
import { LobbyLink } from './lobby-link';
import { useSnapshot } from '@/lib/api/resource';
import { useVisitChanges } from '@/lib/visit-changes';
import { GlideSelect } from '@/components/ui/glide-select';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CalendarDays, CalendarClock, CheckCheck, Clock3, MapPin, Search } from 'lucide-react';
import type { Pasien, Sesi } from '@/lib/types';
import { StatusBadge } from '@/components/shared';
import { LogoSymbol, LogoWordmark } from '@/components/logo';
import { DemoAction } from '@/components/demo-action';
import { TravelPlanner } from '@/components/travel-planner';
import { Button } from '@/components/ui/button';
function BookingLink({ children }: { children: React.ReactNode }) {
  return <Link className="booking-link" href="/cek">{children}</Link>;
}
export function PublicHeader({ rumahSakit }: { rumahSakit: string }) {
  return <header className="public-header"><div className="public-brand"><Link href="/jadwal" aria-label="KapanDok, jadwal dokter" className="logo-lockup"><LogoSymbol /><LogoWordmark /></Link><span className="public-hospital">{rumahSakit}</span></div><div className="public-header-bottom"><Link className="button primary" href="/masuk">Masuk <ArrowRight aria-hidden="true" /></Link></div></header>;
}
export function PublicSchedule() {
  const { sesi, snapshot } = useSnapshot();
  const [query, setQuery] = useState(''); const [poli, setPoli] = useState(''); const filtered = sesi.filter(s => (!poli || s.poli === poli) && `${s.dokter} ${s.poli}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="public-schedule"><div className="public-title"><div><h1>Jadwal dokter hari ini</h1><p>Periksa waktu praktik sebelum berangkat ke rumah sakit.</p></div><div className="public-date"><CalendarDays /><span>Senin, 9 November 2026<small>Diperbarui {snapshot} WIB</small></span></div></div><div className="public-tools"><label className="search public-search"><Search /><input aria-label="Cari poli atau nama dokter" placeholder="Cari poli atau nama dokter" value={query} onChange={e => setQuery(e.target.value)} /></label><div className="public-filter"><span>Poli</span><GlideSelect ariaLabel="Filter poli publik" value={poli} onChange={setPoli} options={[{ value: '', label: 'Semua poli' }, ...sesi.map(s => ({ value: s.poli, label: s.poli }))]} /></div><LobbyLink /></div><div className="public-booking-banner"><div><h2>Sudah punya jadwal kunjungan?</h2><p>Gunakan kode booking untuk melihat jam datang pribadi Anda.</p></div><BookingLink>Cek jam datang saya <ArrowRight /></BookingLink></div><p className="public-results" role="status">{filtered.length} dokter ditemukan</p><div className="public-doctors">{filtered.map(s => <article key={s.id} className="public-doctor"><div className="public-doctor-head"><span className="doctor-initial">{s.dokter.replace(/^dr\.\s*/i, '').charAt(0)}</span><div><h2><Link href={`/jadwal/${s.id}`}>{s.dokter}</Link></h2><p>Poli {s.poli}</p></div></div><div className="public-time"><span>{s.status === 'batal' ? 'Praktik dibatalkan' : s.status === 'berjalan' ? 'Sudah mulai' : 'Perkiraan mulai'}</span>{s.status !== 'batal' && <strong>{s.prediksi_mulai}</strong>}</div><div className="public-status"><span>Jadwal {s.jadwal}</span><StatusBadge status={s.status} label={s.status === 'terlambat_terkonfirmasi' ? 'Terlambat' : undefined} /></div>{s.status === 'terlambat_terkonfirmasi' && <p className="patient-reason">Waktu praktik diperbarui. Periksa jam datang Anda melalui kode booking.</p>}</article>)}{!filtered.length && <div className="empty"><h2>Jadwal tidak ditemukan</h2><p>Coba nama dokter atau poli lain.</p><Button variant="secondary" onClick={() => { setQuery(''); setPoli(''); }}>Lihat semua dokter</Button></div>}</div><p className="public-time-note"><Clock3 />Semua waktu dalam WIB. Perkiraan mulai dapat berubah; jam datang pribadi mengikuti nomor antrean.</p><footer className="public-footer"><Link className="button ghost" href="/bantuan">Bantuan</Link><Link className="button ghost" href="/privasi">Kebijakan privasi</Link></footer></section>;
}
export function Arrival({ pasien: initialPatient, sesi: initialSession }: { pasien: Pasien; sesi: Sesi }) {
  const data = useSnapshot();
  const pasien = data.antrean_rina.find(p => p.kode_booking === initialPatient.kode_booking) ?? initialPatient;
  const sesi = data.sesi.find(s => s.id === initialSession.id) ?? initialSession;
  const { changes } = useVisitChanges();
  const change = changes[pasien.kode_booking];
  const [departure, setDeparture] = useState<string | null>(null);
  if (sesi.status === 'batal') return <section className="arrival-detail">
    <h1>Praktik dibatalkan</h1><p>{sesi.dokter} · Poli {sesi.poli}</p>
    {change ? <p role="status">Jadwal pengganti: {change.slot.hari}, {change.slot.jam} WIB.</p> :
      <p>Pilih slot pengganti untuk kunjungan {pasien.kode_booking}.</p>}
    <Link className="button" href={`/k/${pasien.kode_booking}/jadwal-ulang`}>{change ? 'Lihat jadwal pengganti' : 'Pilih slot pengganti'}</Link>
  </section>;
  return <><div className="arrival-title"><p>Jam datang saya</p><h1>{pasien.nama}</h1><span className="muted">Kode {pasien.kode_booking}</span></div>{change && <p role="status">Jadwal pengganti: {change.slot.hari}, {change.slot.jam} WIB. Estimasi perjalanan berikut mengacu pada jadwal awal.</p>}<section className="arrival-time panel alt"><div className="arrival-time-label"><Clock3 /><h2>Saran berangkat</h2></div><div className="display-time">{departure ?? pasien.saran_berangkat}<span>WIB</span></div><div className="arrival-grid"><div><span>Datang ke poli</span><strong>{pasien.jam_datang}</strong></div><div><span>Perkiraan dipanggil</span><strong>{pasien.perkiraan_dipanggil}</strong></div></div><p className="queue-number">Nomor antrean <b>{pasien.antrean}</b></p></section><TravelPlanner pasien={pasien} onDeparture={setDeparture} /><section className="arrival-detail"><dl><div><dt>Dokter</dt><dd>{sesi.dokter}</dd></div><div><dt>Poli</dt><dd>{sesi.poli}</dd></div></dl><p><Clock3 />Dokter diperkirakan mulai {sesi.prediksi_mulai}. Periksa pembaruan jam datang sebelum berangkat.</p></section>{pasien.status_pesan === 'hadir' && <p className="presence"><CheckCheck />Kehadiran tercatat</p>}<Button asChild className="full-width"><Link href={`/k/${pasien.kode_booking}/jadwal-ulang`}><CalendarClock />Jadwal ulang</Link></Button><DemoAction variant="ghost" className="full-width" title="Lokasi poli dan bantuan" message={`Tujuan kunjungan: Poli ${sesi.poli}, ${data.rumah_sakit}. Tunjukkan kode booking ${pasien.kode_booking} kepada petugas informasi.`}><MapPin />Lokasi poli dan bantuan</DemoAction><p className="arrival-update">Diperbarui 08.44. Kami kabari lewat WhatsApp bila ada perubahan.</p></>;
}

