const $ = id => document.getElementById(id);
const fixture = await (await fetch('fixture.json')).json();
document.querySelectorAll('[data-doctor]').forEach(el => { el.textContent = fixture.doctor; });
for (const el of document.querySelectorAll('[data-time]')) el.textContent = fixture[el.dataset.time];
for (const header of document.querySelectorAll('.waHead')) header.innerHTML = '<i class="brand"></i><div><b>KapanDok</b><small>online</small></div>';
const symbols = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  people: '<circle cx="10" cy="7" r="4"/><path d="M2 21v-2a8 8 0 0116 0v2m-1-17a4 4 0 010 7m3 4a5 5 0 012 5"/>'
};
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">'+symbols[el.dataset.icon]+'</svg>';
const clamp = t => Math.max(0,Math.min(1,t));
const ease = t => (1-Math.cos(Math.PI*clamp(t)))/2;
const camera = [
  // Time, panel, scale and local focus. Equal timestamps are avoided for deterministic seeks.
  [0,0,1,640,360],[5,0,1.10,640,345],[9.9,0,1.12,640,355],
  [10,1,1,640,360],[15,1,1.06,675,350],[22,1,1.08,664,375],[24.8,1,1.08,664,375],
  [25.65,2,1,640,360],[32,2,1.12,750,336],[35,2,1.10,671,340],[42,2,1.08,675,340],[44.96,2,1.05,680,360],
  [45,3,1,640,360],[50.5,3,1.09,583,342],[54,3,1.07,631,346],[59.5,3,1.14,557,353],[65,3,1.06,640,356],[69.8,3,1.06,640,356],
  [70.7,4,1,640,360],[76,4,1.11,679,365],[84,4,1.13,708,405],[89.96,4,1.04,650,369],
  [90,5,1,640,360],[94.6,5,1.13,547,305],[97.2,5,1.13,547,305],[98.25,5,1.10,712,357],[104.8,5,1.06,680,360],
  [105.55,6,1.1,633,348],[108.3,6,1.16,599,342],[111.6,6,1.13,610,345],[114.5,6,1,640,360]
];
const hops = [
  [0,'opening',.86],[10,'schedule',.13],[13,'schedule',.21],[13.55,'schedule',.31],[14.1,'schedule',.42],[14.65,'schedule',.53],[15.2,'schedule',.66],
  [18.8,'predict',.48],[25,'approve',.77],[31,'approve',.77],[34.36,'approve',.53],[36.5,'ack',.23],
  [45,'arrival',.72],[49.5,'leave',.64],[52.3,'arrive',.63],[55,'called',.63],[58.86,'present',.51],[63.5,'arrival',.74],
  [70,'sent',.79],[75.36,'sent',.88],[79.36,'read',.87],[83.36,'answered',.85],
  [90,'cancel',.78],[93.96,'cancel',.48],[97.6,'slot',.77],[105,'result',.83]
];
const ctx = $('maskot').getContext('2d');
function draw(t, moving) {
  ctx.clearRect(0,0,32,32);
  const square=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const ink='#192f55',blue='#2f66e0',sky='#93baff',face='#edf4ff';
  square(13,2,6,4,ink);square(14,2,4,2,sky);
  for (const [x,y,w,h] of [[9,5,14,19],[6,8,20,13],[5,10,22,9]]) square(x,y,w,h,ink);
  square(9,7,14,15,blue);square(7,10,18,9,blue);square(11,8,10,12,face);square(9,10,14,8,face);
  square(15,8,1,3,blue);square(16,10,2,1,blue);
  const glance=t%6<3?1:0, eye=t%3.75<.14?1:3;
  square(11+glance,13,2,eye,ink);square(18+glance,13,2,eye,ink);square(14,18,4,1,ink);
  const stride=moving ? Math.sign(Math.sin(t*21))*2 : 0;
  square(9-stride,24,3,4,ink);square(7-stride,27,5,2,ink);
  square(20+stride,24,3,4,ink);square(20+stride,27,5,2,ink);
  square(3,15-stride,3,2,ink);square(26,15+stride,3,2,ink);
  if (t>18.5 && t<24.95) for(let j=0;j<8;j++) square(22+j,20-j,3,3,j===7?ink:'#f0af4c');
}
const reveals = [...document.querySelectorAll('[data-after]')];
await document.fonts.ready;
const anchors = new Map();
for (const [,id] of hops) {
  const r = $(id).getBoundingClientRect(), w=$('world').getBoundingClientRect();
  anchors.set(id,{x:r.left-w.left,y:r.top-w.top,width:r.width,height:r.height});
}
function point(event) {
  const [,id,fraction]=event, r=anchors.get(id);
  return [r.x+r.width*fraction, r.y];
}
window.DUR=115;
window.render = function(t) {
  const displayScale=Math.min(innerWidth/1280,innerHeight/720);
  $('screen').style.transform='translate(-50%,-50%) scale('+displayScale+')';
  let ix=camera.findLastIndex(k=>k[0]<=t), a=camera[ix], b=camera[ix+1]||a;
  const u=ease((t-a[0])/(b[0]-a[0]||1)), lerp=(v,w)=>v+(w-v)*u;
  const z=lerp(a[2],b[2]), cx=lerp(a[1]*1280+a[3],b[1]*1280+b[3]), cy=lerp(a[4],b[4]);
  $('world').style.transform='translate('+(640-cx*z)+'px,'+(360-cy*z)+'px) scale('+z+')';
  $('chapter').textContent=t<10?'01':t<45?'02':t<90?'03':'04';
  for(const node of reveals){
    const f=ease((t-Number(node.dataset.after))/.32);
    node.style.opacity=f;node.style.transform='translateY('+((1-f)*8)+'px)';
  }
  $('docStatus').textContent=t<35?'Menunggu konfirmasi':'Dikonfirmasi dokter';
  for (const [id,time] of [['approve',35],['present',59.5],['cancel',94.6]]) $(id).classList.toggle('active',t>=time);
  const i=hops.findLastIndex(k=>k[0]<=t), current=hops[i], prior=hops[Math.max(0,i-1)];
  let [x,y]=point(current), [px,py]=point(prior);
  const phase=clamp((t-current[0])/.64), arc=Math.sin(Math.PI*phase);
  if(Math.abs(px-x)>800) {px=x;py=y;}
  x=px+(x-px)*ease(phase);y=py+(y-py)*ease(phase)-arc*49;
  draw(t,arc>.05);
  const size=t<10?.72:.91;
  const breath=1+.025*Math.sin(t*4)+.09*arc;
  $('maskot').style.transform='translate('+Math.round(x-39)+'px,'+Math.round(y-71)+'px) scale('+(size*(2-breath))+','+(size*breath)+')';
  const focus = t<10?'opening':t<25?'predict':t<45?'approve':t<70?'present':t<90?'answered':t<97.5?'cancel':t<105?'slot':'result';
  const target=anchors.get(focus), hit={approve:35,present:59.5,cancel:94.6}[focus];
  const idle=hit?1-ease((t-hit+3)/2.6):.48+.4*Math.sin(t*.31);
  $('cursor').style.transform='translate('+(target.x+target.width*.68+idle*75)+'px,'+(target.y+target.height*.56+idle*45)+'px)';
};
window.render(0);
window.READY=true;
