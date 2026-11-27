import { persistent, apiBase, type VisitView } from './demo';
import { cache } from 'react';
import fixture from '@/data/mockup-data.json';
import type { Snapshot } from './resource';

export const getSnapshot = cache(async (): Promise<Snapshot> => {
  if (process.env.NEXT_PUBLIC_DATA_MODE !== 'api') return fixture;

  const base = (process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '');
  async function get(path: string) {
    const response = await fetch(`${base}/api/v1${path}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`API KapanDok tidak tersedia (${response.status}).`);
    return response.json();
  }
  const meta = await get('/meta');
  if (meta.schema_version !== '1' || meta.mode !== 'demo') {
    throw new Error('Versi atau mode API tidak cocok dengan demo KapanDok.');
  }
  return get('/snapshot');
});

type Integration = { id: string; status: string; last_sync: string | null; latency_ms: number | null };

export async function getIntegrations(): Promise<Integration[] | null> {
  if (process.env.NEXT_PUBLIC_DATA_MODE !== 'api') {
    return [{ id: 'simrs', status: 'fixture', last_sync: null, latency_ms: null }];
  }

  const base = (process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '');
  try {
    const response = await fetch(`${base}/api/v1/integrasi`, {
      cache: 'no-store',
      headers: { 'X-Demo-Role': 'admin' },
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export async function getVisit(code: string): Promise<VisitView | null> {
  if (persistent) {
    const response = await fetch(apiBase+'/kunjungan?kode='+encodeURIComponent(code),{cache:'no-store'});
    if(response.status===404) return null;
    if(!response.ok) throw new Error('Kunjungan tidak dapat dibaca.');
    return response.json();
  }
  const snapshot=await getSnapshot();
  const visit=snapshot.antrean_rina.find(p=>p.kode_booking===code);
  return visit ? {kunjungan:visit,sesi:snapshot.sesi[0]} : null;
}
