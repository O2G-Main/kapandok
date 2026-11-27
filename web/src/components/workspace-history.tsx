'use client';
import { useState } from 'react';
import { apiBase, persistent } from '@/lib/api/demo';
import { useApiResource, useWorkspace } from '@/lib/api/resource';
import { StatusBadge } from './shared';

export function WorkspaceHistory({ messages = false }: { messages?: boolean }) {
  const { data, log, role } = useWorkspace();
  const audit=useApiResource<{id:number;title:string;at:string}[]>(messages?'':'/audit');
  const outbox=useApiResource<{id:number;template:string;kode_booking:string|null;status_pesan:string}[]>(messages?'/pesan':'');
  const [error,setError]=useState('');
  if(persistent) return <section className="panel"><h1>{messages?'Status pesan':'Log aktivitas'}</h1>
    {!messages && role==='admin' && <button className="button secondary" onClick={async()=>{
      try {
        const response=await fetch(apiBase+'/audit.csv',{headers:{'X-Demo-Role':role}});
        if(!response.ok)throw new Error('Ekspor gagal.');
        const link=document.createElement('a'); const url=URL.createObjectURL(await response.blob());
        link.href=url;link.download='audit-kapandok.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      }catch{setError('Log belum dapat diekspor.');}
    }}>Ekspor CSV</button>}
    {(error||audit.error||outbox.error)&&<p role="alert">{error||audit.error||outbox.error}</p>}
    {messages?<ul>{outbox.data?.map(item=><li className="directory-row" key={item.id}><b>{item.kode_booking??'Dokter'}</b> {item.template} · {item.status_pesan}</li>)}</ul>
    :<ol>{audit.data?.map(row=><li className="directory-row" key={row.id}><time>{new Date(row.at).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})}</time> {row.title}</li>)}</ol>}</section>;
  return <section className="panel"><h1>{messages ? 'Status pesan' : 'Log aktivitas'}</h1>
    {messages && <p className="muted">Status terbaru per kunjungan pada sesi {data.sesi[0].dokter}.</p>}
    {messages ? <ul>{data.antrean_rina.map(p => <li className="directory-row" key={p.kode_booking}><b>{p.nama}</b><span>{p.kode_booking}</span><StatusBadge status={p.status_pesan} /></li>)}</ul>
      : log.length ? <ol>{log.map((item, i) => <li className="directory-row" key={i}><time>{item.time}</time>{item.title}</li>)}</ol> : <p>Belum ada perubahan dalam sesi ini.</p>}
  </section>;
}
