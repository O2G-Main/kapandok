const required = ['nama_pasien', 'no_wa', 'poli', 'dokter', 'tanggal', 'slot_awal'];
export const csvHeader = [...required, 'jenis_kunjungan', 'kode_booking'].join(',');

function records(text: string) {
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && c === ',') { row.push(field.trim()); field = ''; }
    else if (!quoted && c === '\n') {
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; field = '';
    } else field += c;
  }
  if (quoted) throw new Error('Tanda kutip CSV belum ditutup.');
  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export function previewVisits(text: string) {
  const [header = [], ...rows] = records(text.replace(/^\uFEFF/, ''));
  const missing = required.filter(k => !header.includes(k));
  if (missing.length) throw new Error('Kolom wajib belum ada: ' + missing.join(', '));
  if (new Set(header).size !== header.length) throw new Error('Nama kolom harus unik.');
  const codes = new Set<string>();
  return rows.map((row, i) => {
    const fields: Record<string,string> = Object.fromEntries(header.map((key, index) => [key, row[index] ?? '']));
    const errors = required.filter(key => !fields[key]).map(key => key + ' kosong');
    if (row.length !== header.length) errors.push('Jumlah kolom berbeda');
    if (!/^\+?\d{8,15}$/.test(fields.no_wa)) errors.push('Nomor WA tidak valid');
    if (!/^([01]\d|2[0-3])[.:][0-5]\d$/.test(fields.slot_awal)) errors.push('Jam tidak valid');
    const date = new Date(fields.tanggal + 'T00:00:00Z');
    if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10) !== fields.tanggal) errors.push('Tanggal tidak valid');
    if (fields.jenis_kunjungan && !['baru','kontrol'].includes(fields.jenis_kunjungan.toLowerCase())) errors.push('Jenis kunjungan tidak valid');
    const code = fields.kode_booking || crypto.randomUUID();
    if (codes.has(code)) errors.push('Kode booking ganda');
    if (!errors.length) codes.add(code);
    return { line: i + 2, name: fields.nama_pasien, session: [fields.dokter,fields.poli,fields.tanggal].join(' / '), code, errors };
  });
}
