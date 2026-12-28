// Mouth shapes from the spoken sounds, timed on the real loudness of the recorded line.
const VIS={a:'A','ɑ':'A','æ':'A','ʌ':'A','ɐ':'A','ɛ':'E',e:'E','ə':'e','ɚ':'e','ɜ':'e',i:'I','ɪ':'I','ᵻ':'I',y:'U',u:'U','ʊ':'U',o:'O','ɔ':'O','ø':'U','œ':'O','ɒ':'O',w:'U','ɥ':'U',m:'M',b:'M',p:'M',f:'F',v:'F',s:'S',z:'S','ʃ':'R','ʒ':'R','ʧ':'R','ʤ':'R',t:'T',d:'T',n:'T',l:'L','ɫ':'L','ɹ':'R','ʁ':'K',r:'L','ɾ':'T','θ':'L','ð':'L',k:'K','ɡ':'K',g:'K','ŋ':'K',j:'I',h:'e','ʋ':'F',c:'R','ɟ':'R','ʈ':'T','ɖ':'T','ɽ':'L','ɳ':'T',q:'K',x:'K','ɣ':'K'};
const LEN={A:1.5,E:1.3,O:1.45,U:1.25,I:1.15,e:.9,M:.8,F:.8,S:.9,R:.85,T:.55,L:.65,K:.6,_:.35};
// opening, width, teeth, tongue
const SH={A:[1,.15,.5,.5],E:[.68,.7,.7,.4],I:[.4,.95,1,.15],O:[.8,-.75,.1,.3],U:[.42,-1.1,0,0],e:[.5,.1,.5,.3],M:[0,.1,0,0],F:[.16,.35,1,0],S:[.2,.6,1,0],R:[.3,-.6,.8,0],T:[.3,.35,.8,.35],L:[.42,.3,.5,1],K:[.42,.25,.4,.1],_:[.03,0,0,0]};
// Compact track: loudness every 20 ms plus [shape, start, end] list. Small enough to store with the audio.
export function lipTrack(phon,pcm,sr=24000,marks=null){const hop=sr*.02|0,n=Math.ceil(pcm.length/hop),e=new Float32Array(n);let mx=1;for(let i=0;i<n;i++){let s=0;const a=i*hop,b=Math.min(pcm.length,a+hop);for(let k=a;k<b;k++)s+=pcm[k]*pcm[k];e[i]=Math.sqrt(s/Math.max(1,b-a));mx=Math.max(mx,e[i])}
  const env=new Uint8Array(n);let act=0;const cum=new Float32Array(n+1);for(let i=0;i<n;i++){const v=e[i]/mx;env[i]=Math.min(255,v*255);act+=v>.045?1:0;cum[i+1]=act}
  if(marks){const seg=[],words=[];let w=null,long=0;for(const[c,a,b]of marks){if(c==='ː'){if(seg.length)seg[seg.length-1][2]=+b.toFixed(3);if(w)w[1]=+b.toFixed(3);continue}if(c==='ˈ'||c==='ˌ'){long=long||a+1e-4;continue}if(/[\s.,!?;:—…]/.test(c)){if(b-a>.02)seg.push(['_',+a.toFixed(3),+b.toFixed(3)]);if(w)words.push(w);w=null;long=0;continue}const s=long||a;long=0;if(w)w[1]=+b.toFixed(3);else w=[+s.toFixed(3),+b.toFixed(3)];if(VIS[c])seg.push([VIS[c],+s.toFixed(3),+b.toFixed(3)])}if(w)words.push(w);if(seg.length)return{env,seg,words}}
  // phrases are matched to the stretches between real pauses, then sounds are spread inside each stretch
  const u=[];let long=1;for(const c of phon){if(c==='ː'){if(u.length)u[u.length-1][1]*=1.45;continue}if(c==='ˈ'){long=1.18;continue}if(VIS[c]){u.push([VIS[c],LEN[VIS[c]]*('AEIOUe'.includes(VIS[c])?long:1)]);if('AEIOUe'.includes(VIS[c]))long=1}}
  const tot=u.reduce((a,x)=>a+x[1],0)||1,seg=[];let q=0,j=0;const find=x=>{while(j<n&&cum[j+1]<x)j++;return j*.02};for(const[s,w]of u){const a=find(q/tot*act+.001);q+=w;const b=find(q/tot*act+.001);seg.push([s,+a.toFixed(3),+Math.max(b,a+.03).toFixed(3)])}return{env,seg}}
const at=(L,t)=>{const s=L.seg;let a=0,b=s.length-1;if(b<0||t<s[0][1]||t>s[b][2]+.03)return'_';while(a<b){const m=a+b+1>>1;if(s[m][1]<=t)a=m;else b=m-1}return s[a][0]};
export const loud=(L,t)=>{const i=t/.02,j=Math.floor(i);if(j<0||j>=L.env.length)return 0;const a=L.env[j],b=L.env[Math.min(j+1,L.env.length-1)];return(a+(b-a)*(i-j))/255};
// loudness without the flicker, for hands and head
export const beat=(L,t)=>{let s=0,n=0;for(let d=-.12;d<=.121;d+=.04){const w=1-Math.abs(d)*5;s+=loud(L,t+d)*w;n+=w}return s/n};
export function mouth(L,t){const r=[0,0,0,0];let W=0;for(const[d,w]of[[-.04,.5],[-.015,1],[.015,1],[.045,.7]]){const s=SH[at(L,t+d+.02)];for(let k=0;k<4;k++)r[k]+=s[k]*w;W+=w}const l=Math.min(1,(loud(L,t-.02)+loud(L,t)*2+loud(L,t+.02))/4*2.3),sil=l<.07?l/.07:1,closed=at(L,t+.01)==='M'||at(L,t+.01)==='F';return{o:r[0]/W*(closed?.14:1)*(.4+.75*l)*sil,w:r[1]/W,te:r[2]/W,to:r[3]/W,v:1,b:l>.75?1:0}}
// Before the voice exists (previews), a steady talking movement stands in.
export const fakeMouth=t=>({o:.25+.45*Math.abs(Math.sin(t*9)),w:Math.sin(t*5),te:.5,to:.3,v:1});
