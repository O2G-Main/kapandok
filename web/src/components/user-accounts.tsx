'use client';

import { useState } from 'react';
import { useApiResource, useWorkspace } from '@/lib/api/resource';
import { Button } from './ui/button';

type Account = {email:string;nama:string;peran:'admin'|'petugas';aktif:boolean};

export function UserAccounts() {
  const {data:users,error}=useApiResource<Account[]>('/pengguna');
  const {commit}=useWorkspace();
  const [editing,setEditing]=useState<Account>();
  const [notice,setNotice]=useState('');
  return <section className="panel"><h1>Pengguna</h1>
    {error && <p role="alert">{error}</p>}
    <ul>{users?.map(user=><li key={user.email} className="directory-row"><strong>{user.nama}</strong> {user.email} · {user.peran} · {user.aktif?'Aktif':'Nonaktif'}
      <Button variant="secondary" onClick={()=>setEditing(user)}>Ubah {user.nama}</Button></li>)}</ul>
    <form key={editing?.email ?? 'baru'} className="management-form" onSubmit={async event=>{
      event.preventDefault();
      const form=event.currentTarget;
      const fields=new FormData(form);
      const common={nama:fields.get('nama'),peran:fields.get('peran')};
      const success=editing
        ? await commit('/pengguna/'+encodeURIComponent(editing.email),{...common,aktif:fields.has('aktif')},'PUT')
        : await commit('/pengguna',{...common,email:fields.get('email'),password:fields.get('password')});
      if(success){form.reset();setEditing(undefined);setNotice('Akun tersimpan.');}
    }}><h2>{editing?'Ubah pengguna':'Tambah pengguna'}</h2>
      <label>Nama<input name="nama" defaultValue={editing?.nama} required /></label>
      <label>Email<input name="email" type="email" defaultValue={editing?.email} disabled={!!editing} required /></label>
      {!editing && <label>Sandi awal<input name="password" type="password" autoComplete="new-password" required minLength={12} /></label>}
      <label>Peran<select name="peran" defaultValue={editing?.peran??'petugas'}><option value="petugas">Petugas poli</option><option value="admin">Admin</option></select></label>
      {editing && <label><input type="checkbox" name="aktif" defaultChecked={editing.aktif} /> Aktif</label>}
      <Button type="submit">Simpan pengguna</Button>{editing && <Button type="button" variant="secondary" onClick={()=>setEditing(undefined)}>Batal</Button>}
    </form><p role="status">{notice}</p></section>;
}
