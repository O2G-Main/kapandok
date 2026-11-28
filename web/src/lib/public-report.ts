import history from '../data/riwayat-sintesis.json';

export const publicSnapshot = process.env.NEXT_PUBLIC_READONLY_SNAPSHOT === '1';

function measures(rows: typeof history) {
  const totals = rows.reduce((t,r) => ({
    terukur:t.terukur+r.terukur, awal:t.awal+r.awal, akhir:t.akhir+r.akhir, lebih_60:t.lebih_60+r.lebih_60,
  }), {terukur:0, awal:0, akhir:0, lebih_60:0});
  const mean = (sum: number) => totals.terukur ? Math.sign(sum)*Math.round(Math.abs(sum)*10/totals.terukur)/10 : null;
  return {terukur:totals.terukur, sebelum:mean(totals.awal), sesudah:mean(totals.akhir),
    selisih:mean(totals.akhir-totals.awal), lebih_60:totals.lebih_60};
}

export function snapshotReport(filters: URLSearchParams) {
  const tersedia = {awal:history[0].tanggal, akhir:history[history.length-1].tanggal,
    poli:[...new Set(history.map(r=>r.poli))].sort()};
  const periode = {tanggal_awal:filters.get('tanggal_awal') || tersedia.awal,
    tanggal_akhir:filters.get('tanggal_akhir') || tersedia.akhir, poli:filters.get('poli')};
  if (![periode.tanggal_awal,periode.tanggal_akhir].every(v=>/^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v))) ||
      periode.tanggal_awal > periode.tanggal_akhir) return {error:'Periksa kembali rentang tanggal.'};
  const rows = history.filter(r=>r.tanggal>=periode.tanggal_awal && r.tanggal<=periode.tanggal_akhir && (!periode.poli || r.poli===periode.poli));
  const dates = [...new Set(rows.map(r=>r.tanggal))].reverse();
  return {data:{tersedia,periode,ringkasan:measures(rows),harian:dates.map(tanggal=>({tanggal,...measures(rows.filter(r=>r.tanggal===tanggal))}))}};
}
