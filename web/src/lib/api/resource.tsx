'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { menit } from '../format';
import type fixture from '@/data/mockup-data.json';

export type Snapshot = typeof fixture;
type Entry = { title: string; time: string };
type Workspace = {
  baseline: Snapshot;
  data: Snapshot;
  fields: Record<string, unknown>;
  setFields: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  log: Entry[];
  apply: (title: string, change: (snapshot: Snapshot) => Snapshot) => void;
};
const WorkspaceContext = createContext<Workspace | null>(null);

export function SnapshotProvider({ value, children }: { value: Snapshot; children: React.ReactNode }) {
  const [fields, setFields] = useState<Record<string, unknown>>({});
  const [state, setState] = useState({ data: value, log: [] as Entry[] });
  // Keep the fixture clock running across client navigation. A server scheduler takes over in M2.
  const [openedAt] = useState(Date.now);
  const limit = state.data.administrasi.pengaturan.batas_konfirmasi;
  useEffect(() => {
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
  return <WorkspaceContext.Provider value={{ ...state, baseline: value, apply, fields, setFields }}>{children}</WorkspaceContext.Provider>;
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
