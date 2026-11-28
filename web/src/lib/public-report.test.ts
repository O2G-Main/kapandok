import { describe, expect, it } from 'vitest';
import { snapshotReport } from './public-report';

describe('snapshot publik sintesis', () => {
  it('mempertahankan agregat PostgreSQL dan filter poli/tanggal', () => {
    expect(snapshotReport(new URLSearchParams()).data?.ringkasan).toEqual({
      terukur:2278,sebelum:22.6,sesudah:21.4,selisih:-1.2,lebih_60:0,
    });
    const day = new URLSearchParams('poli=Mata&tanggal_awal=2026-11-01&tanggal_akhir=2026-11-01');
    expect(snapshotReport(day).data?.ringkasan).toEqual({terukur:18,sebelum:21,sesudah:20.4,selisih:-0.6,lebih_60:0});
    expect(snapshotReport(new URLSearchParams('poli=kosong')).data?.ringkasan.sebelum).toBeNull();
    expect(snapshotReport(new URLSearchParams('tanggal_awal=2027-01-01')).error).toBeTruthy();
  });
});
