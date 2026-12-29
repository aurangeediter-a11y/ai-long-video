// Downloads that survive a weak connection: they wait, try again, and go on from where they stopped.
const PIECE=2097152,STALL=25000,PATIENCE=6e5,nap=ms=>new Promise(r=>setTimeout(r,ms));
export const offline=e=>/failed to fetch|load failed|networkerror|network error|dynamically imported|importscripts/i.test(e&&e.message||'');
const halted=()=>Object.assign(new Error('Stopped'),{stopped:1});
// one request. Gives up by itself when nothing arrives for a while.
async function once(url,range,onB,stop){const c=new AbortController();let last=Date.now(),n=0;const tm=setInterval(()=>{if(stop()||Date.now()-last>STALL)c.abort()},400);
 try{const r=await fetch(url,{signal:c.signal,headers:range?{range:`bytes=${range[0]}-${range[1]}`}:{}});if(range&&r.status===416)return{end:true,b:new Uint8Array(0)};if(!r.ok)throw Object.assign(new Error(`The server answered ${r.status}.`),{gone:r.status===404||r.status===410});
  const a=[],rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;last=Date.now();a.push(value);n+=value.length;onB(value.length)}const b=new Uint8Array(n);let i=0;for(const x of a){b.set(x,i);i+=x.length}
  if(!n)throw new Error('Nothing arrived.');return{b,whole:!!range&&r.status===200,end:!range||r.status===200||n<range[1]-range[0]+1}}catch(e){onB(-n);throw e}finally{clearInterval(tm)}}
// runs a job again and again until it works. Only ten minutes without any success count as a failure.
export async function keepTrying(job,{say=()=>{},stop=()=>false}={}){const t0=Date.now();for(let k=1;;k++){if(stop())throw halted();try{return await job(k)}catch(e){if(stop())throw halted();if(e.gone)throw e;console.info(`download, try ${k}: ${e.message}`);
  if(Date.now()-t0>PATIENCE)throw new Error('The internet connection is not working. What has been downloaded is kept. Check your internet, then press Make video again and it goes on from there.');
  const until=Date.now()+Math.min(15000,800*2**Math.min(k,5));say(navigator.onLine===false?'No internet. Waiting for the connection to come back':`Weak internet. Trying again (${k})`);const off=navigator.onLine===false;while(!stop()&&(Date.now()<until||navigator.onLine===false&&Date.now()-t0<PATIENCE)){await nap(300);if(off&&navigator.onLine)break}}}}
export const quick=(url,onB,stop)=>once(url,null,onB,stop).then(r=>r.b);
export const load=(url,o={})=>keepTrying(()=>once(url,null,o.onB||(()=>{}),o.stop||(()=>false)),o).then(r=>r.b);
// large files come in small pieces. Every finished piece is kept on the device, so nothing is downloaded twice.
export async function pieces(url,name,kv,o){const out=[],onB=o.onB||(()=>{}),stop=o.stop||(()=>false);for(let i=0;;i++){const id=`part|${name}|${i}`;let p=await kv(id).catch(()=>null);if(p)onB(p.b.length);else{p=await keepTrying(()=>once(url,[i*PIECE,(i+1)*PIECE-1],onB,stop),{...o,stop});if(p.whole&&i){onB(-p.b.length);out.length=0;out.push(p.b);return out}await kv(id,p).catch(()=>{})}out.push(p.b);if(p.end)return out}}
