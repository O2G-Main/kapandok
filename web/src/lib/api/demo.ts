import type { Pasien, Sesi } from '../types';

export const persistent = process.env.NEXT_PUBLIC_DATA_MODE === 'api' && process.env.NEXT_PUBLIC_BACKEND_PERSISTEN === '1';
export const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '') + '/api/v1';
export type Role = 'petugas' | 'admin';
export type VisitView = { sesi: Sesi; kunjungan: Pasien };

export async function readApi<T>(path: string, role?: Role, init?: RequestInit): Promise<T> {
  const response = await fetch(apiBase + path, {
    cache: 'no-store', signal: AbortSignal.timeout(10000), ...init,
    headers: { ...(role ? { 'X-Demo-Role': role } : {}), ...init?.headers },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message ?? 'API tidak dapat memproses permintaan.');
  return body;
}

export async function writeApi<T = unknown>(path: string, body: object, role?: Role, method = 'POST') {
  return readApi<T>(path, role, { method, headers: { 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() }, body: JSON.stringify(body) });
}

const listeners = new Set<() => void>();
let stream: EventSource | undefined;

function openStream() {
  const refresh = () => listeners.forEach(listener => listener());
  const source = new EventSource(apiBase + '/events');
  source.onopen = refresh;
  for (const type of ['dokter.membalas','pesan.dibalas','demo.reset','pesan.terkirim','snapshot.updated','plan.decided',
    'prediksi.dihitung','kunjungan.dijadwal_ulang','tindak_lanjut.selesai','pengaturan.diubah','usulan.dikonfirmasi','usulan.dibatalkan','source.synced','pengguna.dibuat','pengguna.diubah','pesan.dibaca','pesan.gagal']) {
    source.addEventListener(type, refresh);
  }
  return source;
}

export function subscribe(refresh: () => void) {
  listeners.add(refresh);
  queueMicrotask(() => { if (listeners.has(refresh)) refresh(); });
  stream ??= openStream();
  return () => {
    listeners.delete(refresh);
    if (!listeners.size) { stream?.close(); stream = undefined; }
  };
}
