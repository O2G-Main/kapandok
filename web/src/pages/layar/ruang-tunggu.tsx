import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Router from 'next/router';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { useEffect, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { LogoSymbol } from '@/components/logo';
import { persistent, readApi, subscribe } from '@/lib/api/demo';
import type { Sesi } from '@/lib/types';
import { getSnapshot } from '@/lib/api/client';
import { lobbySchedule, type LobbyMessage, type LobbySchedule } from '@/lib/lobby';
import styles from '@/styles/lobby.module.css';

const font = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap' });
type Props = { initial: LobbySchedule | null; paired: boolean };

// Isolate this public document from the workspace provider and its private snapshot.
export const getServerSideProps: GetServerSideProps<Props> = async ({ query, res }) => {
  res.setHeader('Cache-Control', 'private, no-store');
  const paired = !persistent && query.berpasangan === '1';
  try {
    return { props: { initial: persistent ? await readBoard() : paired ? null : lobbySchedule(await getSnapshot()), paired } };
  } catch {
    return { props: { initial: null, paired } };
  }
};

async function readBoard() {
  const sessions = await readApi<Sesi[]>('/publik/jadwal');
  return lobbySchedule({sesi:sessions,rumah_sakit:'RS AR Fachrudin UMS',administrasi:{tanggal:'2026-11-09'},snapshot:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})});
}

export default function WaitingRoom({ initial, paired }: Props) {
  const [board, setBoard] = useState(initial);
  const [lastResponse, setLastResponse] = useState(initial);
  if (!paired && lastResponse !== initial) {
    setLastResponse(initial);
    if (initial) setBoard(initial);
  }
  const [connected, setConnected] = useState(false);
  const [online, setOnline] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [hint, setHint] = useState('');
  useEffect(() => {
    const network = () => setOnline(navigator.onLine);
    const screen = () => setFullscreen(Boolean(document.fullscreenElement));
    network();
    window.addEventListener('online', network);
    window.addEventListener('offline', network);
    document.addEventListener('fullscreenchange', screen);
    return () => {
      window.removeEventListener('online', network);
      window.removeEventListener('offline', network);
      document.removeEventListener('fullscreenchange', screen);
    };
  }, []);
  useEffect(() => {
    if (persistent) {
      let version = 0;
      const refresh = async () => {
        const turn = ++version;
        try { const latest=await readBoard(); if(turn===version){setBoard(latest);setOnline(true);} }
        catch { if(turn===version)setOnline(false); }
      };
      const close = subscribe(() => void refresh());
      return () => { ++version; close(); };
    }
    if (!paired) {
      const refresh = setInterval(() => {
        if (navigator.onLine) void Router.replace(Router.asPath, undefined, { scroll: false })
          .then(() => setOnline(true), () => setOnline(false));
      }, 60000);
      return () => clearInterval(refresh);
    }
    const token = location.hash.slice(1);
    if (!token || !('BroadcastChannel' in window)) return;
    const channel = new BroadcastChannel('kapandok-lobi-' + token);
    let lastSeen = 0;
    const request = () => {
      if (Date.now() - lastSeen > 90000) setConnected(false);
      channel.postMessage({ type: 'request' } satisfies LobbyMessage);
    };
    channel.onmessage = ({ data }: MessageEvent<LobbyMessage>) => {
      if (data.type === 'offline') setConnected(false);
      if (data.type !== 'schedule') return;
      lastSeen = Date.now();
      setConnected(true);
      setBoard(data.board);
    };
    request();
    const heartbeat = setInterval(request, 10000);
    return () => { clearInterval(heartbeat); channel.close(); };
  }, [paired]);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setHint('');
    } catch { setHint('Gunakan mode layar penuh pada menu browser.'); }
  }
  const stale = board && (paired ? !connected : !online || !initial);
  return <main lang="id" className={styles.board + ' ' + font.className}>
    <Head><title>Jadwal praktik poli · KapanDok</title><meta name="robots" content="noindex,nofollow" /></Head>
    <header><div className={styles.brand}><LogoSymbol />KapanDok</div><button onClick={toggleFullscreen}>
      {fullscreen ? <Minimize /> : <Maximize />}{fullscreen ? 'Keluar layar penuh' : 'Layar penuh'}</button></header>
    <section aria-labelledby="judul-jadwal"><p>{board?.hospital}</p><h1 id="judul-jadwal">Jadwal praktik poli</h1>
      {board && <p>{new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'Asia/Jakarta' }).format(new Date(board.date + 'T00:00:00+07:00'))}</p>}
      {board?.sessions.length ? <table><thead><tr><th>Poli dan dokter</th><th>Jadwal praktik</th><th>Jam mulai</th><th>Status praktik</th></tr></thead>
        <tbody>{board.sessions.map(s => <tr key={s.clinic + s.doctor + s.hours}>
          <th scope="row">{s.clinic}<small>{s.doctor}</small></th><td>{s.hours}<small>{s.registered} pasien terjadwal</small></td>
          <td><strong>{s.start ?? 'Batal'}</strong>{['Menunggu konfirmasi', 'Terjadwal'].includes(s.status) && <small>Perkiraan</small>}</td><td><span data-status={s.status}>{s.status}</span></td>
        </tr>)}</tbody></table> :
        <p role="status" className={styles.empty}>{board ? 'Belum ada jadwal praktik dari sumber aktif.' :
          paired ? 'Menunggu jadwal dari tab sumber. Buka layar lobi dari halaman jadwal atau sesi praktik.' : 'Jadwal belum dapat dimuat. Koneksi akan diperiksa kembali.'}</p>}
    </section>
    <footer><span>{board && 'Diperbarui ' + board.updated + ' WIB'}</span><span role="status">{hint || (stale ? 'Koneksi terputus. Menampilkan jadwal terakhir.' : 'Semua waktu dalam WIB')}</span></footer>
  </main>;
}
