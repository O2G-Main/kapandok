'use client';
import { useRouter } from 'next/navigation';
import { useSessionField, useWorkspace } from '@/lib/api/resource';
import { Button } from './ui/button';

export function DoctorForm({ id }: { id?: string }) {
  const { data, apply } = useWorkspace();
  const [records, setRecords] = useSessionField('directory-dokter', data.sesi.map(s => ({ id: s.id, nama: s.dokter, detail: s.poli, aktif: true })));
  const doctor = records.find(s => s.id === id);
  const router = useRouter();
  if (id && !doctor) return <h1>Dokter tidak ditemukan</h1>;
  return <section className="panel"><h1>{doctor ? 'Ubah dokter' : 'Tambah dokter'}</h1>
    <form className="management-form" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const nama = String(fields.get('nama')).trim(), poli = String(fields.get('poli')).trim();
      if (!nama || !poli) return;
      const key = id ?? crypto.randomUUID();
      const item = { id: key, nama, detail: poli, aktif: fields.get('aktif') === 'on' };
      setRecords(old => doctor ? old.map(r => r.id === key ? item : r) : [...old, item]);
      apply(`Data dokter diperbarui: ${nama}`, prev => ({ ...prev, sesi: prev.sesi.map(s => s.id === key ? { ...s, dokter: nama, poli } : s) }));
      router.push('/admin/dokter');
    }}><label>Nama dokter<input required name="nama" defaultValue={doctor?.nama} /></label><label>Poli<input required name="poli" defaultValue={doctor?.detail} /></label><label className="check-field"><input type="checkbox" name="aktif" defaultChecked={doctor?.aktif ?? true} />Aktif</label><Button>Simpan</Button></form></section>;
}
