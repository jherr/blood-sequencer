import fs from 'node:fs';
const bytes = fs.readFileSync(new URL('./seq.wasm', import.meta.url));
const { instance } = await WebAssembly.instantiate(bytes, {});
const e = instance.exports;
e.__wasm_call_ctors?.();
console.log('exports', Object.keys(e));

const pattern = new Uint8Array(96);
const set = (lane, steps, v=1) => steps.forEach(s => pattern[lane*16+s]=v);
set(0,[0,4,8,12]); set(1,[4,12]); set(2,[0,2,4,6,8,10,12,14]); pattern[2*16+14]=2;
[1,0,1,0,4,0,1,0,1,0,5,0,4,0,3,0].forEach((v,s)=>pattern[3*16+s]=v);
set(4,[0,7,10]);
[0,0,6,0,0,5,0,4,0,0,6,0,8,0,7,5].forEach((v,s)=>pattern[5*16+s]=v);

function render(bars, bpm=122) {
  const sr=48000, frames=Math.floor(sr*60/bpm/4*16*bars);
  const outPtr=e.blood_alloc(frames*2*4,16)>>>0;
  const patPtr=e.blood_alloc(96,16)>>>0;
  new Uint8Array(e.memory.buffer, patPtr, 96).set(pattern);
  const t0=performance.now();
  const got=e.render(outPtr, frames*2, patPtr, 96, sr, bpm, bars, 0.12, 1800, 0.45, 2.2, 0.32, 0, 12345)>>>0;
  const ms=performance.now()-t0;
  const pcm=new Float32Array(e.memory.buffer, outPtr, got*2).slice();
  e.blood_free(outPtr, frames*2*4); e.blood_free(patPtr,96);
  let peak=0,sum=0; for(const x of pcm){peak=Math.max(peak,Math.abs(x));sum+=x*x;}
  const rms=Math.sqrt(sum/pcm.length);
  console.log({bars,frames:got,seconds:got/sr,ms:+ms.toFixed(2),xRealtime:+(got/sr/(ms/1000)).toFixed(1),peak:+peak.toFixed(3),rms:+rms.toFixed(4)});
  return pcm;
}
render(4); render(4); render(16); render(64); render(64);
