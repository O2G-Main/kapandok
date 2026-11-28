'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { persistent, readApi, subscribe, writeApi, type Role, type VisitView } from './demo';
import type { Sesi } from '../types';
import { menit } from '../format';
import type fixture from '@/data/mockup-data.json';

export type Snapshot = typeof fixture;
type Entry = { title: string; time: string };
type Workspace = {
  role: Role;
  commit: (path: string, body: object, method?: string) => Promise<boolean>;
  baseline: Snapshot;
  data: Snapshot;
  fields: Record<string, unknown>;
  setFields: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  log: Entry[];
  apply: (title: string, change: (snapshot: Snapshot) => Snapshot) => void;
};
const WorkspaceContext = createContext<Workspace | null>(null);

export function SnapshotProvider({ value, role, children }: { value: Snapshot; role: Role; children: React.ReactNode }) {
  const [fields, setFields] = useState<Record<string, unknown>>({});
  const [state, setState] = useState({ data: value, log: [] as Entry[] });
  const path = usePathname() ?? '/';
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    if (!persistent) return;
    const turn = ++sequence.current;
    try {
      let next = { data: value, log: [] as Entry[] };
      if (/^\/(app|admin|akun)(\/|$)/.test(path)) {
        next = await readApi<typeof next>('/workspace', role);
      } else {
        const list = await readApi<Sesi[]>('/publik/jadwal');
        const code = path.startsWith('/k/') ? path.split('/')[2] : path === '/' || path === '/pitch' ? 'KD-4812' : null;
        const visit = code ? await readApi<VisitView>('/kunjungan?kode=' + encodeURIComponent(code)) : null;
        const sid = path.startsWith('/dokter/') ? path.split('/')[2] : path === '/' || path === '/pitch' ? 's-pd-rina' : null;
        const doctor = sid ? await readApi<{ sesi: Sesi }>('/demo/dokter/' + encodeURIComponent(sid)) : null;
        const queue = visit ? [...value.antrean_rina.filter(p => p.kode_booking !== visit.kunjungan.kode_booking), visit.kunjungan].sort((a,b) => a.antrean-b.antrean) : value.antrean_rina;
        if (visit && !list.some(session => session.id === visit.sesi.id)) list.push(visit.sesi);
        next.data = { ...value, antrean_rina: queue, sesi: list.map(s => ({
          ...value.sesi.find(base => base.id === s.id), ...s, ...(doctor?.sesi.id === s.id ? doctor.sesi : {}),
        })) };
      }
      if (turn === sequence.current) { setState(next); setError(''); }
    } catch (e) {
      if (turn === sequence.current) setError(e instanceof Error ? e.message : 'Pembaruan data gagal.');
    }
  }, [path, role, value]);
  const invalidate = useCallback(() => { sequence.current += 1; }, []);
  useEffect(() => {
    if (!persistent) return;
    const close = subscribe(() => void refresh());
    return () => { invalidate(); close(); };
  }, [refresh, invalidate]);
  async function commit(endpoint: string, body: object, method = 'POST') {
    try {
      await writeApi(endpoint, body, /^\/(app|admin|akun)(\/|$)/.test(path) ? role : undefined, method);
      await refresh();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Perubahan gagal disimpan.');
      return false;
    }
  }
  // Keep the fixture clock running across client navigation. A server scheduler takes over in M2.
  const [openedAt] = useState(Date.now);
  const limit = state.data.administrasi.pengaturan.batas_konfirmasi;
  useEffect(() => {
    if (persistent) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (const session of value.sesi.filter(s => s.status === 'menunggu_konfirmasi')) {
      const sent = session.konfirmasi_dokter.match(/(\d{2}\.\d{2})/);
      const elapsed = sent ? menit(value.snapshot) - menit(sent[1]) : 0;
      for (const step of [1, 2]) {
        const label = step === 1 ? 'Pengingat konfirmasi' : 'Belum dikonfirmasi';
        const deadline = openedAt + (step * limit - elapsed) * 60000;
        timers.push(setTimeout(() => setState(prev => {
          const current = prev.data.sesi.find(s => s.id === session.id);
          if (!current || current.status !== 'menunggu_konfirmasi' ||
              current.konfirmasi_dokter !== (step === 1 ? session.konfirmasi_dokter : 'Pengingat konfirmasi')) return prev;
          return { data: { ...prev.data, sesi: prev.data.sesi.map(s => s.id === current.id ? {...s, konfirmasi_dokter: label} : s) },
            log: [{title: current.dokter + ': ' + label, time: new Date().toLocaleTimeString('id-ID', {hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'})}, ...prev.log] };
        }), Math.max(0, deadline - Date.now())));
      }
    }
    return () => timers.forEach(clearTimeout);
  }, [value, openedAt, limit]);
  function apply(title: string, change: (snapshot: Snapshot) => Snapshot) {
    const time = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date());
    setState(previous => ({ data: change(previous.data), log: [{ title, time }, ...previous.log] }));
  }
  return <WorkspaceContext.Provider value={{ ...state, role, commit, baseline: value, apply, fields, setFields }}>{error && <p role="alert">{error}</p>}{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const state = useContext(WorkspaceContext);
  if (!state) throw new Error('Data ruang kerja belum tersedia.');
  return state;
}

export function useSnapshot() {
  return useWorkspace().data;
}

export function useSessionField<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const { fields, setFields } = useWorkspace();
  const read = (values: Record<string, unknown>) => (values[key] as T | undefined) ?? initial;
  return [read(fields), next => setFields(previous => ({
    ...previous, [key]: typeof next === 'function' ? (next as (old: T) => T)(read(previous)) : next,
  }))];
}

export function useApiResource<T>(url: string, authenticated = true) {
  const { role } = useWorkspace();
  const [result, setResult] = useState<{url: string; data: T}>();
  const [error, setError] = useState('');
  useEffect(() => {
    if (!persistent || !url) return;
    let version = 0;
    const refresh = async () => {
      const turn = ++version;
      try {
        const data = await readApi<T>(url, authenticated ? role : undefined);
        if (turn === version) { setResult({url,data}); setError(''); }
      } catch (e) { if (turn === version) setError(e instanceof Error ? e.message : 'Pembacaan data gagal.'); }
    };
    const close = subscribe(() => void refresh());
    return () => { ++version; close(); };
  }, [url, authenticated, role]);
  return { data: result?.url === url ? result.data : undefined, error };
}
