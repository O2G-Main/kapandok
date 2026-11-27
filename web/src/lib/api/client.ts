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
