// What the hands and head do while someone speaks: chosen from the words, the punctuation and the feeling.
const W=o=>Object.entries(o).map(([k,v])=>[k,new RegExp(`^(?:${v})$`,'iu')]);
const KEY=W({
 no:"no|not|never|nothing|nobody|don't|can't|won't|didn't|non|pas|jamais|rien|personne|نہیں|نہ|مت|کبھی|ہرگز|نه|نۀ|مه|هېڅ|چرې",
 stop:"stop|wait|listen|careful|watch|enough|hey|arrête|arrêtez|attends|attendez|écoute|écoutez|attention|assez|رکو|ٹھہرو|سنو|سنیں|بس|خبردار|دیکھو|واوره|اودرېږه|ودرېږه|بس|ګوره",
 wave:"hello|hi|bye|goodbye|morning|salut|bonjour|revoir|سلام|ہیلو|خدا|السلام|سلامونه|پخیر",
 plead:"please|sorry|thanks|thank|forgive|help|save|promise|pitié|pardon|désolé|désolée|merci|aide|aidez|promets|معاف|شکریہ|شکر|مہربانی|پلیز|مدد|بچا|وعدہ|مننه|شکریه|بخښنه|مهرباني|کومک",
 think:"think|maybe|perhaps|remember|know|idea|why|understand|pense|peut-être|souviens|sais|idée|pourquoi|comprends|شاید|سوچ|سوچو|یاد|پتہ|سمجھ|کیوں|معلوم|ښائي|ولې|پته|یاد|پوهېږم|سوچ",
 wide:"all|every|everything|everyone|everybody|whole|world|big|huge|tout|toute|tous|toutes|monde|énorme|grand|سب|سارا|ساری|سارے|پوری|پورا|دنیا|بڑا|بڑی|ټول|ټوله|دنیا|غټ|لوی",
 me:"i|me|my|mine|i'm|i'll|i've|je|j'ai|moi|mon|ma|mes|میں|مجھے|میرا|میری|میرے|زه|زۀ|ما|زما|ماته",
 you:"you|your|you're|yours|tu|toi|t'es|ton|ta|tes|vous|votre|تم|تمہیں|تمہارا|تمہاری|تمہارے|آپ|تو|ته|تۀ|تا|ستا|تاسو",
 one:"one|once|only|first|un|une|seul|seulement|ایک|صرف|پہلا|پہلی|یو|یوه|یواځې"});
const ORDER=['stop','no','plead','wave','wide','think','one','you','me'];
const FEEL={angry:['jab','you','jab','low'],shock:['shield','up','ask'],scared:['shield','plead','shield'],sad:['low','me','rest'],cry:['plead','me','low'],tired:['low','rest'],happy:['open','up','side'],laugh:['up','open','side'],determined:['fist','you','side'],smirk:['side','rest','me'],worried:['plead','ask','low'],neutral:['side','open','other','rest']};
export const words=t=>t.split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w));
const bare=w=>w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'').replace(/’/g,"'");
// start and end of the k-th word, from the voice itself when known
export function when(l,k,n){const w=l.lips&&l.lips.words;if(w&&w.length){const a=w[Math.min(w.length-1,Math.floor(k*w.length/n))],b=w[Math.min(w.length-1,Math.max(0,Math.ceil((k+1)*w.length/n)-1))];return[a[0],Math.max(a[0]+.05,b[1])]}return[l.dur*k/n,l.dur*(k+1)/n]}
export function gestures(text,feel,l,seed){const w=words(text),n=w.length,out=[];if(!n)return out;const parts=[];let a=0;w.forEach((x,i)=>{if(/[.?!…,;:۔،؟؛]["»”]?$/.test(x)||i===n-1||i-a>8){const e=x.match(/[?؟!]/);parts.push([a,i,e?e[0]==='!'?'!':'?':'']);a=i+1}});
 const F=FEEL[feel]||FEEL.neutral;let used='';parts.forEach(([p,q,m],j)=>{const T0=when(l,p,n)[0],T1=when(l,q,n)[1];if(T1-T0<.22)return;let kind=null,at=T0;
   let best=99;for(let i=p;i<=q;i++){const b=bare(w[i]);for(let r=0;r<ORDER.length;r++)if(r<best&&KEY.find(k=>k[0]===ORDER[r])[1].test(b)){best=r;kind=ORDER[r];at=when(l,i,n)[0]}}
   if(m==='?'&&(best>4||feel==='shock'))kind='ask',at=T0;if(m==='!'&&best>5)kind=F[0],at=T0;if(feel==='angry'&&(kind==='you'||kind==='one'))kind='jab';if(!kind||kind===used&&best>1)kind=F[(j+seed)%F.length],at=T0;if(kind===used)kind=F[(j+seed+1)%F.length];used=kind;
   const s=Math.max(0,Math.min(at-.16,T1-.45)),prev=out[out.length-1];if(prev)prev.b=Math.min(prev.b,s+.02);out.push({a:s,b:Math.max(T1+.1,s+.5),kind});if(T1-s>2.6){const c=s+(T1-s)*.55,o=F[(j+seed+2)%F.length];out[out.length-1].b=c;out.push({a:c,b:T1+.1,kind:o===kind?'other':o})}});return out}
