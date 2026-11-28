import { describe, expect, it } from 'vitest';
import { csvHeader, previewVisits } from './import-visits';

describe('pratinjau kunjungan CSV', () => {
  it('menerima koma di dalam kutip dan membuat kode kosong', () => {
    const [row] = previewVisits(csvHeader+'\r\n"Contoh, A",0000000000,Poli,Dokter,2026-11-09,09.30,kontrol,');
    expect(row.errors).toEqual([]);
    expect(row.name).toBe('Contoh, A');
    expect(row.code).toBeTruthy();
  });
  it('menolak baris salah dan tetap menerima baris berikutnya', () => {
    const rows = previewVisits(csvHeader+'\nA,x,P,D,2026-02-31,25:80,,X\nB,0000000000,P,D,2026-02-28,09.00,,X\nC,0000000000,P,D,2026-02-28,09.00,,X');
    expect(rows.map(r=>r.errors.length)).toEqual([3,0,1]);
  });
});
