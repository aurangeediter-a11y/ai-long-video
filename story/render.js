// One helper that draws and encodes pieces of the film. Several run side by side, and a hidden window does not slow them.
import {Film} from './engine.js';import {loadFonts} from './fonts.js';
let film=null,enc=null,cfg,fps,out=[],bad=null,desc=null,halt=false,Q=Promise.resolve();
const pause=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
const room=()=>new Promise(r=>{if('ondequeue'in enc){enc.addEventListener('dequeue',r,{once:true});setTimeout(r,250)}else setTimeout(r,3)});
async function start(d){await loadFonts(d.P.lang);cfg=d.cfg;fps=d.fps;film=new Film(new OffscreenCanvas(cfg.width,cfg.height),d.P,{W:cfg.width,H:cfg.height,subs:d.subs});film.TL=d.TL;
 enc=new VideoEncoder({output:(c,m)=>{if(m&&m.decoderConfig&&m.decoderConfig.description)desc=new Uint8Array(ArrayBuffer.isView(m.decoderConfig.description)?m.decoderConfig.description.buffer.slice(m.decoderConfig.description.byteOffset,m.decoderConfig.description.byteOffset+m.decoderConfig.description.byteLength):m.decoderConfig.description.slice(0));const b=new Uint8Array(c.byteLength);c.copyTo(b);out.push({b,t:c.timestamp,k:c.type})},error:e=>{bad=bad||e}});enc.configure(cfg);
 film.draw(0);if(film.lost())throw new Error('graphics lost');const f=new VideoFrame(film.c.canvas,{timestamp:0});f.close()}
async function piece(a,b){out=[];for(let i=a;i<b;i++){if(halt)return;if(bad)throw bad;if(film.lost()){await new Promise(r=>setTimeout(r,400));film.rebuild()}film.draw(i/fps);if(film.lost()){i--;continue}
  const f=new VideoFrame(film.c.canvas,{timestamp:Math.round(i/fps*1e6),duration:Math.round(1e6/fps)});try{enc.encode(f,{keyFrame:i===a||(i-a)%(fps*4)===0})}finally{f.close()}while(enc.encodeQueueSize>5&&!bad)await room();if(i%12===11){postMessage({n:12});await pause()}}
 await enc.flush();if(bad)throw bad;const o=out;out=[];postMessage({done:a,o,desc},o.map(x=>x.b.buffer))}
onmessage=e=>{const d=e.data;if(d.halt){halt=true;return}Q=Q.then(()=>d.P?start(d).then(()=>postMessage({ready:1})):piece(d.a,d.b)).catch(x=>postMessage({err:x&&x.message||String(x),name:x&&x.name}))};
