'use client';
import { useState } from 'react';
import { useWorkspace } from '@/lib/api/resource';
import { readApi, writeApi } from '@/lib/api/demo';
import { PromptBar } from './ui/prompt-bar';

const commands = [
  {label:'Rekap antrean',prompt:'Rekap antrean'},
  {label:'Cari pasien',prompt:'Cari pasien Sri'},
  {label:'Ringkas sesi',prompt:'Ringkas sesi Rina'},
  {label:'Tinjau jadwal ulang',prompt:'Jadwal ulang KD-4812'},
  {label:'Kirim ulang',prompt:'Kirim ulang KD-4812'},
];
type Slot = {id:string;tanggal:string;jam:string};
type Proposal = {id:number;kode:string[];slot_id:string|null};
export function DatabaseAssistant() {
  const {data,role,commit} = useWorkspace();
  const [turns,setTurns] = useState<string[]>([]);
  const [proposal,setProposal] = useState<Proposal>();
  const [executed,setExecuted] = useState<number>();
  const [options,setOptions] = useState<{code:string;slots:Slot[]}>();
  const [busy,setBusy] = useState(false);
  const say=(text:string)=>setTurns(old=>[...old,text]);
  async function propose(codes:string[],slot?:Slot) {
    const response = await writeApi<{result:Proposal}>('/asisten/usulan',{jenis:slot?'jadwal_ulang':'kirim_ulang',kode:codes,slot_id:slot?.id},role);
    setProposal(response.result);
    say(slot ? 'Usulan jadwal '+codes[0]+' untuk '+slot.tanggal+' pukul '+slot.jam : 'Usulan kirim ulang ke '+codes.join(', '));
  }
  async function request(text:string) {
    const query=text.trim();
    const command=query.toLowerCase();
    if(busy) return;
    say(query); setBusy(true); setProposal(undefined); setOptions(undefined);
    try {
      if(command.startsWith('cari pasien ')) {
        const patients=await readApi<{nama:string;kode_booking:string;antrean:number}[]>('/asisten/cari?q='+encodeURIComponent(query.slice(11)),role);
        say(patients.map(p=>p.nama+' · '+p.kode_booking+' · antrean '+p.antrean).join('\n') || 'Pasien tidak ditemukan.');
      } else if(command.startsWith('ringkas sesi ') || command==='rekap antrean') {
        const s=command==='rekap antrean'?data.sesi[0]:data.sesi.find(s=>s.dokter.toLowerCase().includes(command.slice(13)));
        if(!s){say('Sesi tidak ditemukan.');return;}
        const recap=await readApi<{dokter:string;prediksi_mulai:string;pasien:number;status:{status_pesan:string;jumlah:number}[]}>('/asisten/sesi/'+s.id+'/rekap',role);
        say(recap.dokter+' · '+recap.prediksi_mulai+' · '+recap.pasien+' pasien\n'+recap.status.map(v=>v.status_pesan+' '+v.jumlah).join(', '));
      } else if(command.startsWith('kirim ulang ')) {
        await propose(query.slice(12).toUpperCase().split(/[\s,]+/).filter(Boolean));
      } else if(command.startsWith('jadwal ulang ')) {
        const code=query.slice(13).trim().toUpperCase();
        const slots=await readApi<Slot[]>('/kunjungan/'+encodeURIComponent(code)+'/slot');
        setOptions({code,slots}); say(slots.length?'Pilih slot untuk menyiapkan usulan.':'Belum ada slot pengganti.');
      } else say('Pilih rekap, cari pasien, ringkas sesi, jadwal ulang, atau kirim ulang.');
    } catch(e){say(e instanceof Error?e.message:'Permintaan gagal.');} finally{setBusy(false);}
  }
  return <section className="panel chat-panel" aria-label="Percakapan dengan asisten">
    <ol className="chat-thread" aria-live="polite"><li>Yang bisa dikerjakan: rekap antrean, cari pasien, ringkas sesi, serta usulan jadwal atau kirim ulang.</li>
      {turns.map((line,i)=><li key={i} style={{whiteSpace:'pre-line'}}>{line}</li>)}</ol>
    {options?.slots.map(slot=><button key={slot.id} className="chip" onClick={async()=>{try{await propose([options.code],slot);setOptions(undefined);}catch(e){say(String(e));}}}>{slot.tanggal} · {slot.jam}</button>)}
    {proposal && <button className="button primary" onClick={async()=>{if(await commit('/asisten/usulan/'+proposal.id+'/konfirmasi',{})){setExecuted(proposal.id);setProposal(undefined);say('Usulan tersimpan. Pesan ditahan lima menit.');}}}>Konfirmasi usulan</button>}
    {executed && <button className="chip" onClick={async()=>{if(await commit('/asisten/usulan/'+executed+'/batal',{})){setExecuted(undefined);say('Usulan dibatalkan.');}}}>Batalkan aksi</button>}
    <PromptBar commands={commands} busy={false} onSend={request} onStop={()=>{}} />
  </section>;
}
