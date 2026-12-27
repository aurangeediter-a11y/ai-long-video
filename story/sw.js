// The app itself: newest version when online, saved copy when offline. Large files that never change: saved copy first.
const C='story-app-v2',L='story-lib-v2',APP=['./','index.html','app.js','script.js','engine.js','characters.js','sets.js','lips.js','voice.js','audio.js','export.js','GUIDE.md','manifest.json','examples/en.txt','examples/fr.txt','lib/three.module.js','lib/three.core.js','lib/RoundedBoxGeometry.js','lib/mp4-muxer.js','lib/file-worker.js','lib/aac-worker.js','lib/fredoka.woff2','voices/vocab.json','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(APP.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('story-')&&x!==C&&x!==L).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=(n,q,r)=>{if(r.ok&&r.status===200){const c=r.clone();return caches.open(n).then(k=>k.put(q,c)).catch(()=>{})}};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||/model\.part/.test(u.pathname)||q.headers.has('range'))return;
 if(/\/voices\/\w+\.bin$|\/lib\/(ort|espeak)\//.test(u.pathname))return e.respondWith(caches.open(L).then(c=>c.match(q,{ignoreSearch:true})).then(m=>m||fetch(q).then(r=>{e.waitUntil(Promise.resolve(keep(L,q,r)));return r})));
 const saved=()=>caches.open(C).then(c=>c.match(q,{ignoreSearch:true})),net=fetch(q,{cache:'no-cache'}).then(r=>{e.waitUntil(Promise.resolve(keep(C,q,r)));return r});net.catch(()=>{});
 e.respondWith(Promise.race([net.catch(()=>null),new Promise(r=>setTimeout(r,4000,null))]).then(r=>r||saved().then(m=>m||net)))});
