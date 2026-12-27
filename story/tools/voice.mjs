// Makes one WAV per scene with the free Kokoro voice and writes a timeline.
// node voice.mjs <project.json> <lang> <outDir> <reel-maker dir> <kokoro voices dir>
import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const [,,proj,lang,out,rm,vdir]=process.argv;const ort=createRequire(process.cwd()+'/')('onnxruntime-node');
const P=JSON.parse(fs.readFileSync(proj));fs.mkdirSync(out,{recursive:true});
const vocab=JSON.parse(fs.readFileSync(rm+'/voices/kokoro/vocab.json'));
const model=Buffer.concat([0,1,2,3].map(i=>fs.readFileSync(`${rm}/voices/kokoro/model.part${i}`)));
const ses=await ort.InferenceSession.create(model);
const b=fs.readFileSync(`${vdir}/${P.voice[lang]}.bin`),sty=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const wm=await WebAssembly.compile(fs.readFileSync(rm+'/lib/espeak/espeak-ng.wasm'));
const esp=(await import('file://'+path.resolve(rm+'/lib/espeak/espeak-ng.js'))).default;
async function ipa(t){const m=await esp({arguments:['--phonout','out','-q','--ipa','-v',lang==='fr'?'fr-fr':'en-us','-f','in'],preRun:[m=>m.FS.writeFile('in',t)],
 instantiateWasm:(i,cb)=>{WebAssembly.instantiate(wm,i).then(x=>cb(x));return{}},print(){},printErr(){}});return m.FS.readFile('out',{encoding:'utf8'})}
const clean=p=>p.replace(/\([a-z-]+\)/g,'').replace(/\s+/g,' ').trim().replace(/tʃ/g,'ʧ').replace(/dʒ/g,'ʤ').replace(/-/g,'').replace(/ʔn̩/g,'tən').replace(/n̩/g,'ən');
async function phon(t){let s='';for(const m of t.matchAll(/([^.,?!]+)([.,?!]*)/g)){if(m[1].trim())s+=(s?' ':'')+clean(await ipa(m[1].trim()))+m[2]}return s}
const SR=24000,scenes=[];let at=.35;
for(let i=0;i<P.scenes.length;i++){const s=P.scenes[i],ph=await phon(s[lang]);
 const miss=[...ph].filter(c=>vocab[c]===undefined);if(miss.length)console.log('unknown phonemes',miss.join(' '));
 const ids=[...ph].map(c=>vocab[c]).filter(x=>x!==undefined),r=Math.min(ids.length,sty.length/256-1);
 const o=await ses.run({input_ids:new ort.Tensor('int64',BigInt64Array.from([0,...ids,0].map(BigInt)),[1,ids.length+2]),style:new ort.Tensor('float32',sty.slice(r*256,r*256+256),[1,256]),speed:new ort.Tensor('float32',Float32Array.from([lang==='fr'?1:.98]),[1])});
 const w=o.waveform.data,h=Buffer.alloc(44),d=Buffer.alloc(w.length*2);let pk=0;for(const x of w)pk=Math.max(pk,Math.abs(x));for(let k=0;k<w.length;k++)d.writeInt16LE(Math.round(w[k]/pk*29000),k*2);
 h.write('RIFF',0);h.writeUInt32LE(36+d.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(SR,24);h.writeUInt32LE(SR*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(d.length,40);
 fs.writeFileSync(`${out}/${i}.wav`,Buffer.concat([h,d]));const v=w.length/SR,dur=v+(s.tail||.15);scenes.push({start:i?at:0,voiceAt:at,voice:v,end:at+dur});at+=dur;console.log(i,v.toFixed(2),ph)}
fs.writeFileSync(out+'/timeline.json',JSON.stringify({lang,total:at,scenes},null,1));console.log('total',at.toFixed(1));
