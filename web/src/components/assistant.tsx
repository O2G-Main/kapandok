'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarClock, Database, ShieldCheck } from 'lucide-react';
import { useSnapshot } from '@/lib/api/resource';
import { Panel, StatusBadge } from '@/components/shared';
import { PromptBar } from '@/components/ui/prompt-bar';
import { LogoSymbol } from '@/components/logo';
import './assistant.css';

function Petugas({ jam, children }: { jam: string; children: React.ReactNode }) {
  return <li className="chat-row from-user"><div className="bubble user">{children}</div><span className="chat-meta">Rahmat · {jam}</span></li>;
}
function Asisten({ jam, jejak, children }: { jam: string; jejak: string; children: React.ReactNode }) {
  return <li className="chat-row from-ai"><LogoSymbol className="ai-avatar" /><div className="ai-body"><span className="chat-meta"><b>Asisten KapanDok</b> · {jam}</span><p className="trace"><Database aria-hidden="true" />{jejak}</p>{children}</div></li>;
}

export function Assistant() {
  const data = useSnapshot();
  const [turns, setTurns] = useState<{ text: string; kind: 'rekap' | 'analisis' | 'konfirmasi' | 'lain'; note?: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [proposal, setProposal] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const { asisten, antrean_rina: antrean, ringkasan_pesan_rina: ringkasan } = data;
  const rina = data.sesi[0];
  const belum = antrean.filter(p => p.status_pesan !== 'hadir');
  const nur = antrean.find(p => p.kode_booking === asisten.analisis.kode_booking);
  const slotUsulan = asisten.analisis.slot.find(s => s.id === asisten.analisis.usulan.slot_id);
  if (!nur || !slotUsulan) throw new Error('Skenario asisten tidak cocok dengan antrean.');
  const commands = [
    { label: 'Rekap pasien belum konfirmasi', prompt: asisten.rekap.permintaan },
    { label: 'Analisis jadwal ulang Ibu Nur', prompt: asisten.analisis.permintaan },
  ];

  function send(text: string) {
    if (timer.current !== undefined) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      setBusy(false);
      const normalized = text.toLowerCase().trim();
      const kind = normalized === asisten.rekap.permintaan.toLowerCase() || normalized === '/rekap' ? 'rekap'
        : normalized === asisten.analisis.permintaan.toLowerCase() || normalized === '/jadwal-ulang' ? 'analisis'
        : 'lain';
      setProposal(kind === 'analisis');
      setTurns(previous => [...previous, { text, kind }]);
    }, 400);
  }

  function stop() {
    clearTimeout(timer.current);
    timer.current = undefined;
    setBusy(false);
  }

  return <>
    <div className="page-heading"><div><h1>Asisten</h1><p className="overview-subtitle">Coba rekap antrean dan usulan jadwal ulang dengan data simulasi.</p></div></div>
    <div className="bento assistant-grid">
      <section className="panel span8 chat-panel" aria-label="Percakapan dengan asisten">
        <ol className="chat-thread" aria-live="polite">
          {turns.length === 0 && <li>Gunakan tombol tambah untuk memilih contoh permintaan.</li>}
          {turns.map((turn, index) => <li key={index}>
          <ol className="chat-thread">
          <Petugas jam="Simulasi">{turn.text}</Petugas>
          {turn.kind === 'rekap' &&
          <Asisten jam={asisten.rekap.jam} jejak={`Membaca antrean ${rina.dokter.split(',')[0]} (${rina.pasien} pasien)`}>
            <p>Ada <b>{belum.length} dari {rina.pasien} pasien</b> yang belum konfirmasi hadir: {ringkasan.minta_jadwal_ulang} minta jadwal ulang, {ringkasan.dibaca_belum_membalas} sudah membaca tapi belum membalas, dan {ringkasan.belum_dibaca} belum membaca.</p>
            <div className="ai-table" tabIndex={0} aria-label="Pasien yang belum konfirmasi hadir, gulir untuk melihat semua kolom">
              <table>
                <thead><tr><th scope="col">Pasien</th><th scope="col" className="num">Jam datang</th><th scope="col" className="status-col">Status pesan</th></tr></thead>
                <tbody>{belum.map(p => <tr key={p.kode_booking}><td><b>{p.nama}</b><small>Antrean {p.antrean} · {p.kode_booking}</small><span className="status-inline"><StatusBadge status={p.status_pesan} /></span></td><td className="num">{p.jam_datang}</td><td className="status-col"><StatusBadge status={p.status_pesan} /></td></tr>)}</tbody>
              </table>
            </div>
            <Link className="ai-link" href="/app/sesi/s-pd-rina">Buka detail sesi <ArrowRight /></Link>
          </Asisten>}
          {turn.kind === 'analisis' &&
          <Asisten jam={asisten.analisis.jam} jejak="Menghitung slot pengganti dan efek ke antrean">
            <p>Bisa. {nur.nama} (antrean {nur.antrean}, slot {nur.slot_awal}) punya {asisten.analisis.slot.length} slot pengganti dengan {rina.dokter.split(',')[0]}:</p>
            <ul className="slot-list">{asisten.analisis.slot.map(s => <li key={s.id} className={s.id === slotUsulan.id ? 'picked' : ''}><CalendarClock aria-hidden="true" /><span><b>{s.hari}, {s.jam}</b><small>{s.catatan}</small></span>{s.id === slotUsulan.id && <span className="badge info">Disarankan</span>}</li>)}</ul>
            <dl className="flags">
              <div><dt>Efek ke antrean hari ini</dt><dd>{asisten.analisis.efek_antrean}</dd></div>
              {asisten.analisis.penanda.map(f => <div key={f.label}><dt>{f.label}</dt><dd>{f.nilai}<small>Sumber: {f.sumber}</small></dd></div>)}
            </dl>
            <p className="ai-note"><ShieldCheck aria-hidden="true" />Penanda di atas diambil dari data pendaftaran. Penilaian kondisi medis tetap oleh dokter.</p>
            <div className="proposal">
              <div className="proposal-head"><b>Usulan {asisten.analisis.usulan.id}</b><span className="muted small">Berlaku sampai {asisten.analisis.usulan.berlaku_sampai}</span></div>
              <p className="change"><span className="old-slot">Senin, 9 November 2026, {nur.slot_awal}</span><ArrowRight aria-hidden="true" /><b>{slotUsulan.hari}, {slotUsulan.jam}</b></p>
              <p className="muted small">Kode booking tetap {nur.kode_booking}. Konfirmasi ini hanya meninjau kelanjutan alur simulasi.</p>
            </div>
          </Asisten>}
          {(turn.kind === 'lain' || turn.kind === 'konfirmasi') && <Asisten jam="Simulasi" jejak="Asisten demo">
            <p>{turn.note ?? 'Permintaan ini belum tersedia di demo. Pilih contoh rekap atau analisis jadwal ulang.'}</p>
          </Asisten>}
          </ol>
          </li>)}
        </ol>
        {proposal && <div className="chips" aria-label="Tinjau usulan">
          <button className="chip" type="button" disabled={busy} onClick={() => {
            setProposal(false);
            setTurns(previous => [...previous, {
              text: `Konfirmasi usulan ${asisten.analisis.usulan.id}`,
              kind: 'konfirmasi',
              note: 'Konfirmasi dicatat dalam percakapan demo. Jadwal tetap sama karena API aksi asisten belum tersedia.',
            }]);
          }}>Konfirmasi usulan</button>
          <button className="chip" type="button" disabled={busy} onClick={() => setProposal(false)}>Tutup usulan</button>
        </div>}
        <PromptBar commands={commands} busy={busy} onSend={send} onStop={stop} />
      </section>

      <div className="span4 assistant-side">
        <Panel title="Yang bisa dikerjakan">
          <dl className="abilities">
            <div><dt>Langsung</dt><dd>Rekap antrean, cari pasien, ringkas sesi, analisis jadwal ulang</dd></div>
            <div><dt>Setelah Anda setuju</dt><dd>Jadwal ulang satu pasien, kirim ulang WhatsApp (maks 5 pasien)</dd></div>
            <div><dt>Lewat menu sesi</dt><dd>Ubah jam mulai dan batalkan praktik, dengan pratinjau jumlah pasien terdampak</dd></div>
            <div><dt>Tidak dikerjakan</dt><dd>Menilai kondisi medis atau prioritas klinis</dd></div>
          </dl>
        </Panel>
      </div>
    </div>
  </>;
}
