// Original score for the clock mascot. No sampled or remotely generated audio.
import { writeFileSync, mkdirSync } from 'node:fs';
const duration=115;
const rate=48000, TAU=Math.PI*2, length=duration*rate;
const left=new Float32Array(length), right=new Float32Array(length);
let seed=8147;
const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1);
const hz=midi=>440*2**((midi-69)/12);
function voice(start,span,pan,amplitude,osc) {
  const offset=Math.round(start*rate);
  const n=Math.min(Math.round(span*rate),length-offset);
  for(let i=0;i<n;i++) {
    const t=i/rate;
    const release=Math.min(1,(n-i)/(rate*.025));
    const value=amplitude*release*osc(t);
    left[offset+i]+=value*Math.sqrt(1-pan);right[offset+i]+=value*Math.sqrt(pan);
  }
}
function keys(t,note,strength=.15,pan=.44) {
  const f=hz(note);
  voice(t,1.55,pan,strength,x=>Math.min(1,x/.009)*Math.exp(-3.1*x)*
    (.8*Math.sin(TAU*f*x+.42*Math.exp(-9*x)*Math.sin(TAU*f*2*x))+.17*Math.sin(TAU*f*2.002*x)));
}
function pixel(t,note,d=.17,vol=.055) {
  const f=hz(note);
  voice(t,d,.59,vol,x=>Math.min(1,x/.012)*Math.exp(-x/(d*.33))*
    (Math.sin(TAU*f*x)+.22*Math.sin(3*TAU*f*x)+.11*Math.sin(5*TAU*f*x)));
}
const beat=.68, bar=beat*4;
const voicings=[[50,57,61,64,66],[47,54,57,61,62],[43,54,57,59,62],[45,55,59,61,64]];
for(let j=0;j*bar<duration-2;j++) {
  const t=j*bar, [root,...notes]=voicings[j%4];
  if (t >= 103 && t < 107) continue;
  notes.forEach((note,k)=>keys(t+.035+k*.025,note,.105,.3+k*.12));
  keys(t+beat*2.5,notes[j%4]+12,.09,.68);
  for(const delay of [0,beat*2]) {
    const f=hz(root-12);
    voice(t+delay,.95,.48,.30,x=>Math.min(1,x/.014)*Math.exp(-4*x)*(Math.sin(TAU*f*x)+.23*Math.sin(2*TAU*f*x)));
  }
  for(let k=0;k<8;k++) {
    const hit=t+k*beat/2;
    voice(hit,.07,.65,k%2?.025:.043,x=>noise()*Math.exp(-72*x)*Math.min(1,x/.004));
    if(k===2||k===6) voice(hit,.12,.43,.064,x=>Math.exp(-40*x)*(noise()*.75+Math.sin(TAU*178*x)*.25));
  }
}
// An original bell phrase resolves with the report and final wordmark.
[62,66,69,73].forEach((note,i)=>keys(111.5+i*.13,note,.14,.36+i*.1));
pixel(112.22,78,.37,.045);pixel(112.61,74,.68,.04);
const wav=Buffer.alloc(44+length*4);
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);
wav.write('data',36);wav.writeUInt32LE(length*4,40);
for(let i=0;i<length;i++) {
  const fade=Math.min(1,i/(rate*.12),(length-i)/(rate*.8));
  wav.writeInt16LE(Math.round(Math.tanh(left[i])*fade*32000),44+i*4);
  wav.writeInt16LE(Math.round(Math.tanh(right[i])*fade*32000),46+i*4);
}
mkdirSync('work',{recursive:true});writeFileSync('work/music.wav',wav);
