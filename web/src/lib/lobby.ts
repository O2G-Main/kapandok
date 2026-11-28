import type { Snapshot } from './api/resource';

// Only fields that can be shown in the waiting room may cross the tab boundary.
export function lobbySchedule(data: Pick<Snapshot, 'sesi' | 'rumah_sakit' | 'snapshot'> & {administrasi: {tanggal: string}}, updated = data.snapshot) {
  return {
    hospital: data.rumah_sakit,
    date: data.administrasi.tanggal,
    updated,
    sessions: data.sesi.map(s => ({
      clinic: s.poli,
      doctor: s.dokter,
      hours: s.jadwal,
      registered: s.pasien,
      start: s.status === 'batal' ? null : s.prediksi_mulai,
      status: s.status === 'batal' ? 'Batal praktik' : s.status === 'berjalan' ? 'Sudah mulai'
        : s.status === 'menunggu_konfirmasi' ? 'Menunggu konfirmasi'
        : s.status === 'terlambat_terkonfirmasi' || s.konfirmasi_dokter.startsWith('Dikonfirmasi') ? 'Dikonfirmasi dokter' : 'Terjadwal',
    })),
  };
}
export type LobbySchedule = ReturnType<typeof lobbySchedule>;
export type LobbyMessage = { type: 'request' | 'offline' } | { type: 'schedule'; board: LobbySchedule };
