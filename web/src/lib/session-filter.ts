export const sessionFilters = [
  { value: '', label: 'Semua status' },
  { value: 'perhatian', label: 'Perlu perhatian' },
  { value: 'konfirmasi-batal', label: 'Menunggu konfirmasi atau batal' },
  { value: 'menunggu_konfirmasi', label: 'Menunggu konfirmasi dokter' },
];

export function needsAttention(status: string) {
  return !['berjalan', 'tepat_waktu'].includes(status);
}

export function matchesSessionFilter(status: string, filter: string) {
  if (filter === 'perhatian') return needsAttention(status);
  if (filter === 'konfirmasi-batal') return status === 'menunggu_konfirmasi' || status === 'batal';
  return filter === '' || status === filter;
}

export function sessionsHref(status = '', poli = '') {
  const query = new URLSearchParams();
  if (status) query.set('status', status);
  if (poli) query.set('poli', poli);
  return query.size ? '/app?' + query : '/app';
}
