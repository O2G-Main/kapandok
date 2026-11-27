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
  [0,0,1,640,360],[3.4,0,1.06,640,346],[8.2,0,1.18,649,373],[12.93,0,1.12,640,358],
  [13,1,1,640,360],[17,1,1.08,678,347],[21.5,1,1.09,672,380],[27,1,1.12,680,405],[29.75,1,1.10,672,390],
  [30.45,2,1,640,360],[33.3,2,1.07,669,344],[36,2,1.11,703,339],[39.2,2,1.07,684,347],[42.93,2,1.04,660,355],
  [43,3,1,640,360],[46,3,1.06,596,340],[50,3,1.09,662,347],[54.8,3,1.09,680,359],[58.8,3,1.12,547,351],[63.78,3,1.05,636,355],
  [64.48,4,1,640,360],[68,4,1.06,659,354],[73.2,4,1.10,687,389],[78.94,4,1.04,648,365],
  [79,5,1,640,360],[83.7,5,1.12,547,319],[85.7,5,1.10,547,321],[86.7,5,1.07,693,352],[90,5,1.13,718,375],[93.75,5,1.06,684,360],
  [94.45,6,1.03,640,360],[98,6,1.12,615,350],[103,6,1.15,615,347],[106.8,6,1.05,640,360],
  [107.5,7,1,640,360],[110.7,7,1.11,640,381],[113.2,7,1.13,640,393],[115.1,7,1,640,360],[118,7,1,640,360]
];
const hops = [
  [0,'opening',.13],[4.5,'opening',.78],[13,'schedule',.11],[15.4,'schedule',.23],[16,'schedule',.34],[16.6,'schedule',.45],[17.2,'schedule',.56],[17.8,'schedule',.67],[23.2,'predict',.44],
  [30,'approve',.93],[35.36,'approve',.50],[37.4,'ack',.19],
  [43,'arrival',.78],[48.9,'leave',.57],[51.8,'arrive',.57],[54.4,'called',.56],[58.16,'present',.5],[60.5,'arrival',.8],
  [64,'sent',.84],[67.36,'sent',.89],[69.86,'read',.88],[72.56,'answered',.87],
  [79,'cancel',.8],[83.06,'cancel',.54],[86.32,'slot',.78],[89.06,'browseSlots',.72],[90.6,'choices',.89],
  [94,'result',.82],[107,'visitAgain',.78],[109.7,'lastTime',.69],[113.8,'signature',.88]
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
  if (t>21 && t<29.7) for(let j=0;j<8;j++) square(22+j,20-j,3,3,j===7?ink:'#f0af4c');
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
window.DUR=118;
window.render = function(t) {
  const displayScale=Math.min(innerWidth/1280,innerHeight/720);
  $('screen').style.transform='translate(-50%,-50%) scale('+displayScale+')';
  let ix=camera.findLastIndex(k=>k[0]<=t), a=camera[ix], b=camera[ix+1]||a;
  const u=ease((t-a[0])/(b[0]-a[0]||1)), lerp=(v,w)=>v+(w-v)*u;
  const z=lerp(a[2],b[2]), cx=lerp(a[1]*1280+a[3],b[1]*1280+b[3]), cy=lerp(a[4],b[4]);
  $('world').style.transform='translate('+(640-cx*z)+'px,'+(360-cy*z)+'px) scale('+z+')';
  $('chapter').textContent=t<13?'01':t<43?'02':t<79?'03':'04';
  for(const node of reveals){
    const f=ease((t-Number(node.dataset.after))/.32);
    node.style.opacity=f;node.style.transform='translateY('+((1-f)*8)+'px)';
  }
  $('docStatus').textContent=t<36?'Menunggu konfirmasi':'Dikonfirmasi dokter';
  for (const [id,time] of [['approve',36],['present',58.8],['cancel',83.7],['browseSlots',89.7]]) $(id).classList.toggle('active',t>=time);
  const i=hops.findLastIndex(k=>k[0]<=t), current=hops[i], prior=hops[Math.max(0,i-1)];
  let [x,y]=point(current), [px,py]=point(prior);
  const phase=clamp((t-current[0])/.64), arc=Math.sin(Math.PI*phase);
  if(Math.abs(px-x)>800) {px=x;py=y;}
  x=px+(x-px)*ease(phase);y=py+(y-py)*ease(phase)-arc*49;
  draw(t,arc>.05);
  const size=t<13?.72:.84;
  const breath=1+.025*Math.sin(t*4)+.09*arc;
  $('maskot').style.transform='translate('+Math.round(x-39)+'px,'+Math.round(y-71)+'px) scale('+(size*(2-breath))+','+(size*breath)+')';
  const closing=ease((t-113.6)/.78);
  $('visitAgain').style.opacity=1-closing;
  $('signature').style.opacity=closing;
  $('signature').style.translate='0 '+((1-closing)*12)+'px';
  $('chapter').style.opacity=1-closing;
  $('cursor').style.opacity=1-closing;
  $('maskot').style.opacity=1-closing;
  for (const [id,start,end] of [['leave',48.7,51.6],['arrive',51.6,54.3],['called',54.3,57.8]]) {
    $(id).classList.toggle('spoken',t>=start && t<end);
  }
  const focus=t<13?'opening':t<30?'predict':t<43?'approve':t<64?'present':t<79?'answered':t<86?'cancel':t<94?'browseSlots':t<107?'result':'lastTime';
  const target=anchors.get(focus), hit={approve:36,present:58.8,cancel:83.7,browseSlots:89.7}[focus];
  const idle=hit?1-ease((t-hit+3)/2.6):.48+.4*Math.sin(t*.31);
  $('cursor').style.transform='translate('+(target.x+target.width*.68+idle*75)+'px,'+(target.y+target.height*.56+idle*45)+'px)';
};
window.render(0);
window.READY=true;
