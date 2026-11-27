'use client';

import { createContext, useContext, useState } from 'react';
import type fixture from '@/data/mockup-data.json';

export type Snapshot = typeof fixture;
type Entry = { title: string; time: string };
type Workspace = {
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
  function apply(title: string, change: (snapshot: Snapshot) => Snapshot) {
    const time = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date());
    setState(previous => ({ data: change(previous.data), log: [{ title, time }, ...previous.log] }));
  }
  return <WorkspaceContext.Provider value={{ ...state, apply, fields, setFields }}>{children}</WorkspaceContext.Provider>;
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
