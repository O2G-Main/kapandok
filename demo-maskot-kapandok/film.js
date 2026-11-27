const load = async file => (await fetch(file)).json();
const [story, data] = await Promise.all([load('timeline.json'), load('session.json')]);
const el = id => document.getElementById(id);
const clamp = x => Math.max(0,Math.min(1,x));
const ease = t => (1-Math.cos(Math.PI*clamp(t)))/2;
const show = (id, yes) => {el(id).style.visibility = yes ? 'visible' : 'hidden';};
el('newmsg').textContent = data.updated.split('\n')[0];
const updatedStart = /mulai (\d{2}\.\d{2})/.exec(data.updated)[1];
el('initial').textContent = data.before;
for (const row of data.board) {
  const tr = document.querySelector('tbody').insertRow();
  const [identity,hours,start,status] = row.split('\t').map(s=>s.trim());
  const [clinic,doctor]=identity.split('\n');
  const cell = tr.insertCell(); cell.textContent=clinic;
  const name=document.createElement('small'); name.textContent=doctor; cell.append(name);
  tr.insertCell().textContent=hours.split('\n')[0].replace('-','–');
  const time=document.createElement('strong'); time.textContent=start.split('\n')[0]; tr.insertCell().append(time);
  const badge=document.createElement('span'); badge.className='tag'; badge.textContent=status;
  if(status==='Batal praktik') badge.style.cssText='background:#fdecea;color:#a73226';
  if(status==='Menunggu konfirmasi') badge.style.cssText='background:#fff4db;color:#805000';
  tr.insertCell().append(badge);
}

// The watch's hard square edges contrast with the typeset interface.
const ctx=document.querySelector('canvas').getContext('2d');
function watch(t,jump) {
  ctx.clearRect(0,0,24,27);
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const ink='#243653', gold='#edaa38', light='#ffe2a5', rim='#b9781c';
  box(9,1,6,4,ink);box(10,1,4,2,gold);
  box(6,4,12,18,ink);box(3,7,18,13,ink);box(2,9,20,9,ink);
  box(6,6,12,14,gold);box(4,9,16,9,gold);box(6,18,12,3,rim);
  box(7,7,10,12,light);box(5,10,14,6,light);box(8,7,3,1,'#fff6d6');
  const blink=(t%3.73)<0.13, eye=blink?1:3;
  box(8,11,2,eye,ink);box(14,11,2,eye,ink);box(10,16,4,1,ink);
  const wave = Math.sin(t*5)>0 && (jump>.08 || t>52);
  box(0,wave?9:15,3,2,ink);box(21,wave?7:14,3,2,ink);
  box(5,jump>.1?20:22,3,3,ink);box(15,jump>.1?20:22,3,3,ink);
  box(4,jump>.1?22:24,4,1,ink);box(15,jump>.1?22:24,4,1,ink);
}
function anchor(selector, fraction=.5, cursor=false) {
  const rect=document.querySelector(selector).getBoundingClientRect();
  const world=el('world').getBoundingClientRect(), scale=world.width/1280;
  return [(rect.left-world.left+rect.width*fraction)/scale,
    (rect.top-world.top+(cursor ? rect.height*.6 : 0))/scale];
}
const chapters=story.chapters;
window.DUR=story.duration;
window.EV=story.clicks.map(([t,id])=>({t,type:'click',id}));
window.render=function(t) {
  const scale=Math.min(innerWidth/1280,innerHeight/720);
  el('stage').style.transform='translate(-50%,-50%) scale('+scale+')';
  const ch=chapters.findLastIndex(([start])=>t>=start);
  const [start,id,title]=chapters[ch];
  for (const [,sid] of chapters) {
    el(sid).style.opacity = sid === id ? 1 : 0;
    show(sid,sid===id);
  }
  el('early').style.opacity=ease((t-3.65)/.5);
  el('early').style.transform='translateY('+(1-ease((t-3.65)/.5))*20+'px)';
  document.querySelector('#pasien .left').style.transform='translateX('+(1-ease((t-32.75)/.64))*310+'px)';
  el('chapter').textContent=String(ch+1).padStart(2,'0')+'   /   '+title;
  el('caption').textContent=(story.captions.find(([a,b])=>a<=t&&t<b)||story.captions.at(-1))[2];
  const opened=t>=12.1, choosing=t>=15.1 && t<18.5, confirmed=t>=18.5;
  el('first').style.display=(!opened || confirmed)?'flex':'none';
  el('choices').style.display=opened&&!choosing&&!confirmed?'flex':'none';
  el('options').style.display=choosing?'flex':'none';
  show('dack',confirmed);
  el('revised').textContent=confirmed?updatedStart:data.before;
  el('confirmed').textContent=confirmed?'Dikonfirmasi dokter':'Sesuai prediksi (08.41)';
  show('sent',t>=29.6);show('reply',t>=29.6);
  show('presence',t>=29.6);
  document.querySelector('#pasien .right').style.opacity=ease((t-33)/.4);
  show('locationwait',t<40.8); show('result',t>=40.8);
  const zoom=1+.044*Math.sin(Math.PI*clamp((t-start)/((chapters[ch+1]?.[0]??56)-start)));
  el('world').style.transform='scale('+zoom+')';
  const hops=story.hops, i=hops.findLastIndex(([time])=>t>=time);
  const cur=hops[Math.max(0,i)], prev=hops[Math.max(0,i-1)];
  const [toX,toY]=anchor(cur[1],cur[2]),[fromX,fromY]=anchor(prev[1],prev[2]);
  const u=clamp((t-cur[0])/.72), rise=Math.sin(Math.PI*u);
  const x=fromX+(toX-fromX)*ease(u), y=fromY+(toY-fromY)*ease(u)-65*rise;
  watch(t,rise);
  const squash=.05*Math.sin(t*Math.PI*2)+.17*Math.sin(u*Math.PI*2);
  el('mascot').style.transform='translate('+Math.round(x-30)+'px,'+Math.round(y-64)+'px) scale('+(1+squash)+','+(1-squash)+')';
  el('mascot').style.opacity=clamp(t/.4);
  const clickIndex=story.clicks.findIndex(([time])=>time>=t);
  const click=story.clicks[clickIndex];
  let cursorPos = anchor(id==='petugas'?'#initial':'#'+id+' header',.76,true);
  let visible=false;
  if(click && t>click[0]-2.15) {
    const [when,button]=click, dest=anchor('#'+button,.75,true);
    if(dest[0]>=0 && dest[1]>=0) {
      const travel=ease((t-when+2.15)/1.65);
      cursorPos=[dest[0]+95*(1-travel),dest[1]+52*(1-travel)];
      visible=true;
    }
  }
  el('cursor').style.transform='translate('+cursorPos[0]+'px,'+cursorPos[1]+'px)';
  el('cursor').style.opacity=visible?1:0;
  const latest=story.clicks.findLast(([time])=>time<=t);
  const age=latest?t-latest[0]:2;
  show('ring',age<.55);
  if(age<.55) {
    // Anchor clicks whose buttons have already been replaced to the response row.
    const fallback={edit:'#choices',change:'#options',plus:'#first',hadir:'#hadir',openportal:'#openportal',example:'#example'};
    const [rx,ry]=anchor(fallback[latest[1]],.5,true);
    el('ring').style.transform='translate('+(rx-22)+'px,'+(ry-22)+'px) scale('+(0.25+age*2)+')';
    el('ring').style.opacity=1-age/.55;
  }
  const seam=chapters.slice(1).find(([a])=>Math.abs(t-a)<.24);
  el('wipe').style.clipPath=seam ? 'inset(0 '+(100*(1-clamp((t-seam[0]+.24)/.24)))+'% 0 '+(100*clamp((t-seam[0])/.24))+'%)':'inset(0 100% 0 0)';
};
await document.fonts.ready;
window.render(0);window.READY=true;
