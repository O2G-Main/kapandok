'use client';

import { createContext, useContext } from 'react';
import type fixture from '@/data/mockup-data.json';

export type Snapshot = typeof fixture;
const SnapshotContext = createContext<Snapshot | null>(null);

export const SnapshotProvider = SnapshotContext.Provider;

export function useSnapshot() {
  const data = useContext(SnapshotContext);
  if (!data) throw new Error('Snapshot demo tidak tersedia.');
  return data;
}
