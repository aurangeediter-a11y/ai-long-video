/* AURANG KHAN AI – procedural cartoon animation engine (no images, no API) */
(function(){
const TAU=Math.PI*2;
const hash=s=>{let h=2166136261;for(const c of String(s||''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const rnd=seed=>()=>((seed=Math.imul(seed^(seed>>>15),2246822507)^Math.imul(seed^(seed>>>13),3266489909))>>>0)/4294967296;
const lerp=(a,b,t)=>a+(b-a)*t;

/* ---------- vocabulary (English / Urdu / Pashto / Hindi) ---------- */
const V={
 set:{
  night:[],
  village:['village','farm','field','hut','countryside','گاؤں','گاوں','کھیت','دیہات','کلی','کلي','پټي','کروندې','गाँव','खेत'],
  city:['city','town','street','office','shop','car','traffic','شہر','بازار میں','دفتر','سڑک','ښار','سړک','दफ्तर','शहर'],
  market:['market','bazaar','shopkeeper','buy','sell','بازار','دکان','خریدا','بیچ','دوکان','پلور','اخیست','बाजार','दुकान'],
  desert:['desert','sand','camel','dune','صحرا','ریگستان','اونٹ','ریت','دښته','اوښ','शेगिस्तान','रेगिस्तान','ऊंट'],
  sea:['sea','ocean','beach','boat','ship','river','lake','سمندر','دریا','کشتی','ساحل','سیند','بېړۍ','समुद्र','नदी','नाव'],
  forest:['forest','jungle','tree','woods','جنگل','درخت','ځنګل','ونه','जंगल','पेड़'],
  mountain:['mountain','hill','valley','peak','snow','پہاڑ','وادی','چوٹی','غر','غرونه','دره','पहाड़','घाटी'],
  room:['house','home','room','kitchen','bed','door','inside','گھر','کمرہ','باورچی','بستر','دروازہ','کور','کوټه','بستره','घर','कमरा'],
  school:['school','class','teacher','student','lesson','book','سکول','اسکول','استاد','کلاس','کتاب','ښوونځی','ښوونځي','ښوونکی','स्कूल','शिक्षक'],
  palace:['palace','king','emperor','sultan','queen','throne','fort','محل','بادشاہ','سلطان','ملکہ','تخت','قلعہ','پاچا','ماڼۍ','राजा','महल'],
  battle:['war','battle','army','soldier','fire','attack','sword','جنگ','فوج','سپاہی','آگ','حملہ','تلوار','جګړه','لښکر','اور','युद्ध','सेना','आग'],
  road:['road','journey','travel','walked to','bus','سفر','راستہ','بس','لاره','سفر','यात्रा','रास्ता'],
  mosque:['mosque','masjid','prayer','namaz','مسجد','نماز','جومات','لمونځ','मस्जिद']
 },
 time:{
  night:['night','dark','moon','stars','midnight','رات','اندھیر','چاند','تارے','شپه','تیاره','سپوږمۍ','ستوري','रात','अंधेरा','चाँद'],
  evening:['evening','sunset','dusk','شام','غروب','ماښام','لمر لوېدو','शाम'],
  day:['morning','day','sun','noon','صبح','دن','سورج','دوپہر','سهار','ورځ','لمر','सुबह','दिन','सूरज']
 },
 wx:{
  rain:['rain','storm','wet','بارش','بارش','مینہ','باران','بارش','बारिश'],
  snow:['snow','winter','cold','برف','سردی','واوره','ژمی','बर्फ','सर्दी'],
  storm:['thunder','lightning','storm','طوفان','بجلی','تندر','برېښنا','तूफान'],
  wind:['wind','breeze','ہوا','آندھی','باد','हवा']
 },
 emo:{
  laugh:['laugh','haha','ha ha','joke','funny','giggle','ہنس','قہقہ','لطیف','مزاق','خندا','خاندل','خندل','ټوکه','ټوکې','हंस','मज़ाक'],
  happy:['happy','smile','glad','joy','celebrat','خوش','مسکرا','خوشی','خوشحال','خوښ','موسکا','खुश','मुस्कुरा'],
  sad:['sad','cry','tears','weep','grief','died','اداس','رو','آنسو','غم','مر گیا','خفه','ژړا','اوښکې','دق','उदास','रो','आंसू'],
  angry:['angry','shout','yell','furious','slap','غصہ','چیخ','ناراض','تھپڑ','غوسه','قهر','چيغې','गुस्सा','चिल्ला'],
  surprised:['surprise','shock','suddenly','wow','what!','حیران','اچانک','کیا!','حیران','ناڅاپه','हैरान','अचानक'],
  scared:['scared','afraid','fear','ghost','horror','ڈر','خوف','بھوت','ویره','بلا','पेری','डर','भूत']
 },
 act:{
  run:['run','ran','chase','escape','بھاگ','دوڑ','منډه','तेज़','भाग'],
  walk:['walk','went','go to','came','arrive','چل','گیا','آیا','پہنچ','لاړ','راغی','ورغی','چلا','गया','आया','चल'],
  fall:['fell','fall','slip','trip','گر','پھسل','ولوېد','لوېد','गिर','फिसल'],
  fight:['fight','hit','punch','beat','slap','لڑ','مار','تھپڑ','جنګ','وهل','ووهه','लड़','मार'],
  dance:['dance','danced','party','wedding','ناچ','رقص','شادی','اتڼ','واده','नाच','शादी'],
  sleep:['sleep','slept','asleep','dream','نیند','سو','خواب','خوب','ویده','नींद','सो'],
  eat:['eat','ate','food','bread','tea','کھا','کھانا','روٹی','چائے','خوړل','ډوډۍ','چای','खा','रोटी','चाय'],
  think:['think','wonder','idea','remember','سوچ','یاد','خیال','فکر','سوچ','سوچه','सोच','याद']
 }
};
const FEMALE=['woman','girl','mother','wife','sister','daughter','queen','lady','grandmother','aunt','she ','her ','عورت','لڑکی','ماں','بیوی','بہن','بیٹی','ملکہ','دادی','نانی','خالہ','ښځه','نجلۍ','مور','خور','لور','ترور','نیا','औरत','लड़की','माँ','पत्नी','बहन','बेटी'];
const CHILD=['boy','girl','child','kid','son','daughter','baby','بچ','لڑکا','لڑکی','بیٹا','بیٹی','ماشوم','هلک','نجلۍ','زوی','لور','बच्चा','लड़का','लड़की','बेटा'];
const OLD=['old','grandfather','grandmother','elder','baba','بوڑھ','بزرگ','دادا','نانا','بابا','زوړ','نیکه','بابا','मुखिया','बूढ़','दादा'];
const FEM_NAMES=['fatima','ayesha','aisha','zainab','maryam','mariam','sara','sana','hina','amna','khadija','gul bibi','bibi','malala','nazia','rabia','shabana','فاطمہ','عائشہ','زینب','مریم','سارہ','ثنا','حنا','آمنہ','خدیجہ','بی بی','ملالہ','نازیہ','رابعہ','شبانہ','زرغونه','پلوشه','ملالۍ'];
const score=(t,list)=>list.reduce((n,w)=>n+(w&&t.includes(w)?1:0),0);
const best=(t,dict,def)=>{let b=def,m=0;for(const k in dict){const s=score(t,dict[k]);if(s>m){m=s;b=k}}return b};

/* plan a scene from text (fallback when no AI plan) */
function parse(text,chars,prev){
  const t=' '+String(text||'').toLowerCase()+' ';
  let set=best(t,V.set,null);if(set==='night')set=null;
  const time=best(t,V.time,null),wx=best(t,V.wx,'clear'),emo=best(t,V.emo,'neutral'),act=best(t,V.act,'talk');
  let who=(chars||[]).filter(c=>c.name&&t.includes(String(c.name).toLowerCase())).map(c=>c.name).slice(0,3);
  if(!who.length&&prev&&prev.who&&prev.who.length)who=prev.who.slice(0,2);
  const q=/"|“|”|«|»|:/.test(text)?(who[0]||null):null;
  return{set:set||(prev&&prev.set)||'village',time:time||(prev&&prev.time)||'day',weather:wx,who,speaker:q||who[0]||null,emotion:emo==='neutral'&&act==='fight'?'angry':emo,action:act};
}

/* character look from name + description */
function look(name,desc){
  const h=hash(name),r=rnd(h),d=(' '+String(desc||'')+' '+String(name||'')+' ').toLowerCase();
  const female=score(d,FEMALE)>0||FEM_NAMES.some(n=>d.includes(n));
  const child=score(d,CHILD)>0&&score(d,OLD)===0;
  const old=score(d,OLD)>0;
  const skins=['#f1c7a3','#e3a878','#c98b5f','#a86d47','#d8a27a','#8d5a3b'];
  const shirts=['#2e86de','#e15f41','#10ac84','#f7b731','#8854d0','#eb3b5a','#3dc1d3','#20bf6b','#fa8231','#4b7bec','#a55eea','#26de81'];
  const hats=female?['dupatta','dupatta','hijab']:child?['none','cap','none','pakol']:['pakol','turban','cap','none','turban','pakol'];
  let hat=hats[Math.floor(r()*hats.length)];
  if(/turban|pagri|پگڑی|لنګوټه|लुंगी|पगड़ी/.test(d))hat='turban';if(/pakol|پکول|پکول/.test(d))hat='pakol';if(/cap|ٹوپی|خولۍ|टोपी/.test(d))hat=female?hat:'cap';
  return{name,female,child,old,skin:skins[Math.floor(r()*skins.length)],shirt:shirts[Math.floor(r()*shirts.length)],pants:['#ecf0f1','#dfe6e9','#2d3436','#b2bec3','#f5f6fa'][Math.floor(r()*5)],
    hat,hatC:['#8e6e53','#f5f6fa','#2d3436','#c0392b','#16a085','#d35400'][Math.floor(r()*6)],
    hair:old?'#dfe6e9':['#1e1e1e','#3b2a20','#2d1f16'][Math.floor(r()*3)],beard:!female&&!child&&(old||r()<.6),vest:!female&&r()<.5?['#2d3436','#6c5ce7','#b33939','#1e3799'][Math.floor(r()*4)]:null,
    h:child?.62:old?.92:1,seed:h};
}

/* ---------- drawing helpers ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function ell(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fillStyle=col;c.fill()}
function limb(c,x,y,len,ang,w,col){c.save();c.translate(x,y);c.rotate(ang);c.fillStyle=col;rr(c,-w/2,0,w,len,w/2);c.fill();c.restore();return[x-Math.sin(ang)*len,y+Math.cos(ang)*len]}

const SKY={day:['#5ec8f2','#bfe9ff'],evening:['#ff7e5f','#feb47b'],night:['#0b1033','#2a3a6b']};

function sky(c,W,H,time,t,r,wx){
  const g=c.createLinearGradient(0,0,0,H*.75),s=wx==='storm'||wx==='rain'?(time==='night'?['#0a0f1f','#2c3447']:['#6b7a8f','#aab5c3']):SKY[time]||SKY.day;
  g.addColorStop(0,s[0]);g.addColorStop(1,s[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  if(time==='night'){for(let i=0;i<70;i++){const x=(i*97.3%1)*W||((i*0.6180339)%1)*W,y=((i*0.4142)%1)*H*.55,tw=.5+.5*Math.sin(t*3+i);ell(c,((i*0.6180339)%1)*W,y,1.2+tw,1.2+tw,'rgba(255,255,230,'+(0.4+tw*.6)+')')}
    ell(c,W*.8,H*.16,H*.07,H*.07,'#fffbe0');ell(c,W*.8+H*.025,H*.15,H*.06,H*.06,s[0])}
  else if(wx!=='rain'&&wx!=='storm'){const sx=time==='evening'?W*.7:W*.82,sy=time==='evening'?H*.5:H*.15,rad=H*.075;
    c.save();c.translate(sx,sy);c.rotate(t*.3);c.fillStyle=time==='evening'?'rgba(255,200,120,.35)':'rgba(255,240,150,.45)';for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillRect(rad*1.1,-rad*.08,rad*.5,rad*.16)}c.restore();
    ell(c,sx,sy,rad,rad,time==='evening'?'#ffb347':'#ffe066')}
  // clouds
  const cc=time==='night'?'rgba(180,190,220,.25)':wx==='rain'||wx==='storm'?'rgba(90,100,115,.9)':'rgba(255,255,255,.9)';
  for(let i=0;i<(wx==='rain'||wx==='storm'?7:4);i++){const x=((i*.31+t*.012*(1+i%3))%1.3-.15)*W,y=H*(.08+.06*(i%3));c.fillStyle=cc;
    for(let k=0;k<4;k++)ell(c,x+k*H*.06,y+(k%2)*H*.015,H*.06,H*.04,cc)}
}
function hills(c,W,H,col,base,amp,freq,off){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=W/40)c.lineTo(x,base+Math.sin(x/W*freq+off)*amp+Math.sin(x/W*freq*2.3+off*1.7)*amp*.4);c.lineTo(W,H);c.closePath();c.fillStyle=col;c.fill()}
function tree(c,x,y,s,t,col){c.fillStyle='#7a5230';c.fillRect(x-s*.06,y-s*.5,s*.12,s*.5);const sw=Math.sin(t*1.5+x)*s*.03;ell(c,x+sw,y-s*.65,s*.3,s*.28,col||'#2e8b57');ell(c,x-s*.15+sw,y-s*.52,s*.2,s*.18,col||'#3cb371');ell(c,x+s*.17+sw,y-s*.5,s*.2,s*.18,col||'#228b22')}
function house(c,x,y,w,h,col,night){c.fillStyle=col;c.fillRect(x,y-h,w,h);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(x,y-h,w,h*.12);c.fillStyle='#6d4c2f';c.fillRect(x+w*.4,y-h*.55,w*.2,h*.55);c.fillStyle=night?'#ffd76a':'#3b5b7a';c.fillRect(x+w*.12,y-h*.7,w*.18,h*.2);c.fillRect(x+w*.7,y-h*.7,w*.18,h*.2)}
function ground(c,W,H,gy,col,col2){c.fillStyle=col;c.fillRect(0,gy,W,H-gy);c.fillStyle=col2;for(let i=0;i<30;i++){const x=(i*0.6180339%1)*W,y=gy+((i*0.381966)%1)*(H-gy);c.fillRect(x,y,H*.03,H*.006)}}

function background(c,W,H,P,t,i){
  const r=rnd(hash(i+'bg')),time=P.time||'day',n=time==='night',gy=H*.74,set=P.set||'village',wx=P.weather;
  if(set==='room'||set==='school'||set==='mosque'&&false){
    c.fillStyle=set==='school'?'#f3e9d2':['#f6e7c1','#e8d5b7','#d6e6f2','#f2d7d9'][Math.floor(r()*4)];c.fillRect(0,0,W,H);
    c.fillStyle='rgba(0,0,0,.05)';for(let x=0;x<W;x+=H*.12)c.fillRect(x,0,H*.06,gy);
    if(set==='school'){c.fillStyle='#2f5d50';rr(c,W*.25,H*.12,W*.5,H*.3,8);c.fill();c.strokeStyle='#8d6e4a';c.lineWidth=H*.015;c.stroke();c.fillStyle='rgba(255,255,255,.85)';c.font=`${H*.05}px sans-serif`;c.textAlign='center';c.fillText('A B C  ١ ٢ ٣',W*.5,H*.29)}
    else{const wx0=W*.08;c.fillStyle=n?'#0b1033':'#87ceeb';c.fillRect(wx0,H*.16,W*.18,H*.24);if(n)ell(c,wx0+W*.12,H*.22,H*.03,H*.03,'#fffbe0');c.strokeStyle='#8d6e4a';c.lineWidth=H*.012;c.strokeRect(wx0,H*.16,W*.18,H*.24);c.beginPath();c.moveTo(wx0+W*.09,H*.16);c.lineTo(wx0+W*.09,H*.4);c.stroke();
      c.fillStyle='#8d6e4a';c.fillRect(W*.78,H*.2,W*.12,gy-H*.2);ell(c,W*.8,H*.5,H*.01,H*.01,'#f1c40f');
      c.fillStyle='#a0522d';c.fillRect(W*.42,H*.12,W*.16,H*.1);c.fillStyle='#ffeaa7';c.fillRect(W*.43,H*.13,W*.14,H*.08)}
    c.fillStyle='#b5835a';c.fillRect(0,gy,W,H-gy);c.fillStyle='#c0392b';rr(c,W*.2,gy+H*.04,W*.6,H*.16,10);c.fill();c.strokeStyle='#f1c40f';c.lineWidth=H*.008;c.setLineDash([H*.02,H*.015]);c.strokeRect(W*.22,gy+H*.06,W*.56,H*.12);c.setLineDash([]);
    if(n){c.fillStyle='rgba(10,15,50,.35)';c.fillRect(0,0,W,H);const lg=c.createRadialGradient(W*.5,H*.2,0,W*.5,H*.2,H*.6);lg.addColorStop(0,'rgba(255,220,130,.35)');lg.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=lg;c.fillRect(0,0,W,H)}
    return gy;
  }
  sky(c,W,H,time,t,r,wx);
  const dim=n?.55:1,shade=(hex)=>{if(!n)return hex;const v=parseInt(hex.slice(1),16),f=x=>Math.round(x*dim*.8);return`rgb(${f(v>>16&255)},${f(v>>8&255)},${f(v&255)+20})`};
  if(set==='mountain'||set==='village'){
    hills(c,W,H,shade('#7f8fa6'),H*.42,H*.12,7,1+t*.01);
    if(set==='mountain'){for(let k=0;k<4;k++){const px=W*(.1+k*.27),py=H*(.18+(k%2)*.08);c.beginPath();c.moveTo(px-W*.2,H*.65);c.lineTo(px,py);c.lineTo(px+W*.2,H*.65);c.fillStyle=shade('#6c7a89');c.fill();c.beginPath();c.moveTo(px-W*.05,py+H*.08);c.lineTo(px,py);c.lineTo(px+W*.05,py+H*.08);c.fillStyle='#fff';c.fill()}}
    hills(c,W,H,shade('#78b159'),H*.6,H*.05,5,2+t*.02);
  }
  if(set==='desert'){hills(c,W,H,shade('#f0c27b'),H*.58,H*.06,4,t*.02);hills(c,W,H,shade('#e2a65b'),H*.68,H*.05,6,1);
    const cx=((t*.03)%1.4-.2)*W;c.fillStyle=shade('#b5835a');ell(c,cx,gy-H*.12,H*.08,H*.05,shade('#b5835a'));ell(c,cx,gy-H*.18,H*.03,H*.03,shade('#b5835a'));c.fillRect(cx-H*.06,gy-H*.12,H*.015,H*.12);c.fillRect(cx+H*.045,gy-H*.12,H*.015,H*.12);c.fillRect(cx+H*.06,gy-H*.22,H*.02,H*.1)}
  if(set==='sea'){c.fillStyle=shade('#1e6fa8');c.fillRect(0,H*.55,W,H);for(let k=0;k<6;k++){c.beginPath();for(let x=0;x<=W;x+=W/50){const y=H*(.58+k*.07)+Math.sin(x/W*12+t*2+k)*H*.01;x?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle='rgba(255,255,255,'+(.25+k*.05)+')';c.lineWidth=H*.006;c.stroke()}
    const bx=W*.6+Math.sin(t*.5)*W*.05,by=H*.6+Math.sin(t*2)*H*.01;c.fillStyle='#8b5a2b';c.beginPath();c.moveTo(bx-H*.12,by);c.lineTo(bx+H*.12,by);c.lineTo(bx+H*.08,by+H*.05);c.lineTo(bx-H*.08,by+H*.05);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(bx,by-H*.18);c.lineTo(bx,by-H*.01);c.lineTo(bx+H*.09,by-H*.03);c.fill();
    c.fillStyle=shade('#f0d9a0');c.fillRect(0,gy+H*.04,W,H);return gy+H*.04}
  if(set==='city'||set==='market'||set==='palace'||set==='mosque'||set==='battle'||set==='road'){
    if(set==='city'){for(let k=0;k<9;k++){const bw=W*.11,bh=H*(.25+((k*0.618)%1)*.3),bx=k*W*.115-W*.02;c.fillStyle=shade(['#576574','#8395a7','#5f27cd','#222f3e','#c8d6e5'][k%5]);c.fillRect(bx,gy-bh,bw,bh);for(let yy=gy-bh+H*.03;yy<gy-H*.04;yy+=H*.06)for(let xx=bx+bw*.15;xx<bx+bw*.8;xx+=bw*.3){c.fillStyle=n?((k+yy|0)%3?'#ffd76a':'#2c3e50'):'#d6eaf8';c.fillRect(xx,yy,bw*.15,H*.03)}}}
    if(set==='palace'||set==='mosque'){const px=W*.5;c.fillStyle=shade(set==='mosque'?'#f5f6fa':'#f8efe0');c.fillRect(px-W*.25,gy-H*.28,W*.5,H*.28);ell(c,px,gy-H*.28,W*.12,H*.14,shade(set==='mosque'?'#27ae60':'#f5d06f'));c.fillStyle=shade('#f5f6fa');c.fillRect(px-W*.3,gy-H*.5,W*.03,H*.5);c.fillRect(px+W*.27,gy-H*.5,W*.03,H*.5);ell(c,px-W*.285,gy-H*.5,W*.022,H*.03,shade('#f5d06f'));ell(c,px+W*.285,gy-H*.5,W*.022,H*.03,shade('#f5d06f'));c.fillStyle=shade('#6d4c2f');rr(c,px-W*.05,gy-H*.16,W*.1,H*.16,W*.05);c.fill()}
    if(set==='market'){for(let k=0;k<4;k++){const sx=W*(.02+k*.25);c.fillStyle=shade('#8d6e4a');c.fillRect(sx,gy-H*.2,W*.2,H*.2);for(let s=0;s<6;s++){c.fillStyle=s%2?shade('#e74c3c'):shade('#fdfefe');c.beginPath();c.moveTo(sx+s*W*.0334,gy-H*.2);c.lineTo(sx+(s+1)*W*.0334,gy-H*.2);c.lineTo(sx+(s+.5)*W*.0334,gy-H*.15);c.fill()}
      for(let f=0;f<5;f++)ell(c,sx+W*.03+f*W*.035,gy-H*.06,H*.018,H*.018,['#e67e22','#c0392b','#f1c40f','#27ae60','#8e44ad'][(f+k)%5])}}
    if(set==='road'){c.fillStyle=shade('#78b159');c.fillRect(0,gy-H*.1,W,H*.1);for(let k=0;k<5;k++)tree(c,((k*.27+.05-t*.04)%1.2+1.2)%1.2*W-W*.1,gy-H*.06,H*.25,t)}
    if(set==='battle'){c.fillStyle='rgba(180,40,10,.35)';c.fillRect(0,0,W,H);for(let k=0;k<5;k++){const fx=W*(.1+k*.2);for(let f=0;f<6;f++){const fl=(t*3+f+k)%1;ell(c,fx+Math.sin(t*5+f)*H*.02,gy-H*.04-fl*H*.18,H*.035*(1-fl),H*.05*(1-fl),fl<.5?'#ffdd59':'#ff5e3a')}for(let f=0;f<4;f++){const fl=(t*.4+f*.25+k*.1)%1;ell(c,fx+fl*H*.1,gy-H*.2-fl*H*.35,H*.05+fl*H*.06,H*.04+fl*H*.05,`rgba(60,60,60,${.5*(1-fl)})`)}}}
  }
  if(set==='forest'){for(let k=0;k<9;k++)tree(c,W*(k*.12+.02),gy-H*.02,H*(.45+((k*0.618)%1)*.2),t,shade(['#1e8449','#239b56','#196f3d'][k%3]))}
  if(set==='village'){const nh=3+Math.floor(r()*2);for(let k=0;k<nh;k++){const hx=W*(.05+k*.24+r()*.04),hw=W*.14,hh=H*.16;house(c,hx,gy,hw,hh,shade(['#d7a86e','#c89b6d','#e0b483'][k%3]),n)}tree(c,W*.93,gy,H*.35,t);tree(c,W*.02,gy,H*.3,t)}
  const gcol={village:'#c8a165',mountain:'#7cb35a',desert:'#eac086',city:'#7f8c8d',market:'#cfa875',palace:'#e6d3a3',mosque:'#d9c8a0',battle:'#7a4b2a',road:'#555',forest:'#5d8c3a'}[set]||'#9ccc65';
  ground(c,W,H,gy,shade(gcol),'rgba(0,0,0,.08)');
  if(set==='road'){c.fillStyle='#fff';for(let k=0;k<8;k++){const x=((k/8-t*.15)%1+1)%1*W;c.fillRect(x,gy+H*.11,W*.06,H*.012)}}
  if(set==='city'){const cx=((t*.12)%1.3-.15)*W;c.fillStyle='#e74c3c';rr(c,cx,gy+H*.06,H*.22,H*.07,8);c.fill();c.fillStyle='#c0392b';rr(c,cx+H*.04,gy+H*.025,H*.12,H*.05,6);c.fill();ell(c,cx+H*.05,gy+H*.135,H*.025,H*.025,'#222');ell(c,cx+H*.17,gy+H*.135,H*.025,H*.025,'#222')}
  return gy;
}

function weather(c,W,H,wx,t){
  if(wx==='rain'||wx==='storm'){c.strokeStyle='rgba(200,220,255,.6)';c.lineWidth=Math.max(1,H*.003);c.beginPath();for(let i=0;i<120;i++){const x=((i*0.6180339+t*.3)%1)*W,y=((i*0.381966+t*1.7)%1)*H;c.moveTo(x,y);c.lineTo(x-H*.01,y+H*.04)}c.stroke();
    if(wx==='storm'&&(t*1.3%3)<.12){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(0,0,W,H)}}
  if(wx==='snow'){for(let i=0;i<90;i++){const x=((i*0.6180339+Math.sin(t+i)*.02)%1)*W,y=((i*0.381966+t*.12)%1)*H;ell(c,x,y,H*.006,H*.006,'rgba(255,255,255,.9)')}}
  if(wx==='wind'){c.fillStyle='#3cb371';for(let i=0;i<14;i++){const x=((i*0.6180339+t*.4)%1)*W,y=H*(.3+((i*0.381966+Math.sin(t*2+i)*.05)%1)*.5);c.save();c.translate(x,y);c.rotate(t*4+i);ell(c,0,0,H*.012,H*.006,'#7bc96f');c.restore()}}
}

/* ---------- character ---------- */
function person(c,x,gy,S,L,st){
  const t=st.t,act=st.act,emo=st.emo,talk=st.talk,face=st.face||1,h=L.h;
  const s=S*h,legL=s*.22,bodyH=s*.3,headR=s*.105*(L.child?1.15:1);
  let bob=Math.sin(t*2.2+L.seed)*s*.006,lean=0,rot=0,jump=0;
  const walking=act==='walk'||act==='run',sp=act==='run'?14:8;
  if(walking)bob=Math.abs(Math.sin(t*sp))*s*.03;
  if(act==='dance'){bob=Math.abs(Math.sin(t*8))*s*.05;lean=Math.sin(t*4)*.15}
  if(emo==='laugh'){bob=Math.abs(Math.sin(t*16))*s*.025;lean=Math.sin(t*3)*.06}
  if(emo==='surprised')jump=Math.max(0,Math.sin(Math.min(1,(st.lt||0)*2.5)*Math.PI))*s*.08;
  if(act==='fall'){const k=Math.min(1,(st.lt||0)/0.7);rot=k*1.4*face;}
  if(emo==='angry')lean=Math.sin(t*30)*.02;
  if(act==='sleep')rot=-.08;
  c.save();c.translate(x,gy-jump);c.rotate(rot);c.scale(face,1);
  // shadow
  c.save();c.scale(1,.25);ell(c,0,0,s*.16,s*.16,'rgba(0,0,0,.18)');c.restore();
  const hipY=-legL-bob,lsw=walking?Math.sin(t*sp)*.55:act==='dance'?Math.sin(t*8)*.4:0;
  limb(c,-s*.04,hipY,legL,lsw,s*.055,L.pants);limb(c,s*.04,hipY,legL,-lsw,s*.055,L.pants);
  // feet
  ell(c,-s*.04-Math.sin(lsw)*legL+s*.02,-bob*0+(-Math.cos(lsw)*0),s*.045,s*.02,'#3d2b1f');ell(c,s*.04+Math.sin(lsw)*legL+s*.02,0,s*.045,s*.02,'#3d2b1f');
  c.save();c.translate(0,hipY);c.rotate(lean);
  // body (kameez)
  const by=-bodyH;c.fillStyle=L.shirt;rr(c,-s*.1,by,s*.2,bodyH+s*.06,s*.05);c.fill();
  if(L.vest){c.fillStyle=L.vest;rr(c,-s*.1,by,s*.07,bodyH*.85,s*.03);c.fill();rr(c,s*.03,by,s*.07,bodyH*.85,s*.03);c.fill()}
  if(L.hat==='dupatta'||L.hat==='hijab'){c.fillStyle=L.hatC==='#2d3436'?'#e84393':L.hatC;rr(c,-s*.11,by-s*.02,s*.22,bodyH*.5,s*.05);c.fill()}
  // arms
  let aL=.25,aR=-.25;const g=Math.sin(t*(talk>.05?9:2));
  if(talk>.05){aR=-.6+g*.5;aL=.3+Math.sin(t*7)*.15}
  if(walking){aL=-lsw*.8;aR=lsw*.8}
  if(act==='dance'||emo==='happy'&&act!=='walk'){aL=2.6+Math.sin(t*8)*.4;aR=-2.6-Math.sin(t*8+1)*.4}
  if(emo==='laugh'){aL=.9;aR=-.9}
  if(emo==='angry'){aL=2.2+Math.sin(t*20)*.2;aR=-2.2-Math.sin(t*20)*.2}
  if(act==='fight'){aR=-1.6+Math.max(0,Math.sin(t*10))*-.2;aL=1.2}
  if(emo==='scared'){aL=2.8;aR=-2.8}
  if(act==='think'){aR=-2.4}
  if(act==='eat'){aR=-2.7+Math.abs(Math.sin(t*4))*.6}
  const armY=by+s*.03,aw=s*.045,al=s*.2;
  const hL=limb(c,-s*.1,armY,al,aL,aw,L.shirt),hR=limb(c,s*.1,armY,al,aR,aw,L.shirt);
  ell(c,hL[0],hL[1],aw*.65,aw*.65,L.skin);ell(c,hR[0],hR[1],aw*.65,aw*.65,L.skin);
  if(act==='eat')ell(c,hR[0],hR[1]-aw*.5,aw*.9,aw*.5,'#e1b16a');
  // neck + head
  c.fillStyle=L.skin;c.fillRect(-s*.025,by-s*.04,s*.05,s*.05);
  const hy=by-headR*.95,shake=emo==='angry'?Math.sin(t*40)*s*.004:0;
  c.save();c.translate(shake,hy);c.rotate(act==='think'?.1:emo==='sad'?.12:Math.sin(t*1.3+L.seed)*.04);
  if(L.hat==='none'||L.child&&L.hat!=='cap'&&L.hat!=='pakol'){ell(c,0,-headR*.2,headR*1.03,headR*.95,L.hair)}
  if(L.hat==='dupatta'||L.hat==='hijab'){ell(c,0,0,headR*1.2,headR*1.25,L.hatC==='#2d3436'?'#e84393':L.hatC)}
  ell(c,0,0,headR,headR*1.05,L.skin);
  ell(c,-headR*.98,headR*.05,headR*.16,headR*.22,L.skin);ell(c,headR*.98,headR*.05,headR*.16,headR*.22,L.skin);
  if(L.beard){c.fillStyle=L.hair;c.beginPath();c.ellipse(0,headR*.45,headR*.8,headR*(L.old?.75:.6),0,0,Math.PI);c.fill()}
  // eyes
  const ex=headR*.38,ey=-headR*.08,blink=((t+L.seed%7)%3.7)<.12||act==='sleep';
  const red=emo==='angry'?'rgba(231,76,60,.35)':null;if(red){ell(c,0,0,headR,headR*1.05,red)}
  ell(c,-headR*.6,headR*.25,headR*.16,headR*.1,'rgba(255,120,120,.35)');ell(c,headR*.6,headR*.25,headR*.16,headR*.1,'rgba(255,120,120,.35)');
  c.strokeStyle='#1e1e1e';c.lineWidth=Math.max(1,headR*.09);c.lineCap='round';
  if(blink||emo==='laugh'){for(const sx of[-1,1]){c.beginPath();if(emo==='laugh')c.arc(sx*ex,ey+headR*.06,headR*.13,Math.PI*1.15,Math.PI*1.85);else{c.moveTo(sx*ex-headR*.13,ey);c.lineTo(sx*ex+headR*.13,ey)}c.stroke()}}
  else{const er=emo==='surprised'||emo==='scared'?headR*.2:headR*.16,lx=Math.sin(t*.7+L.seed)*headR*.04;for(const sx of[-1,1]){ell(c,sx*ex,ey,er,er*1.15,'#fff');ell(c,sx*ex+lx,ey+er*.15,er*.55,er*.6,'#1e1e1e');ell(c,sx*ex+lx+er*.18,ey-er*.05,er*.18,er*.18,'#fff')}}
  // brows
  c.beginPath();for(const sx of[-1,1]){const by2=ey-headR*.3,tilt=emo==='angry'?.3:emo==='sad'||emo==='scared'?-.25:emo==='surprised'?0:0,lift=emo==='surprised'?-headR*.1:0;c.moveTo(sx*ex-headR*.15,by2+lift-sx*tilt*headR*.4*(-1));c.lineTo(sx*ex+headR*.15,by2+lift+sx*tilt*headR*.4*(-1))}c.strokeStyle=L.hair==='#dfe6e9'?'#7f8c8d':L.hair;c.stroke();
  // nose
  ell(c,0,headR*.12,headR*.09,headR*.07,'rgba(0,0,0,.15)');
  // mouth
  const my=headR*.45;c.lineWidth=Math.max(1,headR*.08);c.strokeStyle='#5a1e1e';
  if(emo==='laugh'){c.beginPath();c.moveTo(-headR*.32,my-headR*.05);c.quadraticCurveTo(0,my+headR*(.45+talk*.2),headR*.32,my-headR*.05);c.closePath();c.fillStyle='#7b1e1e';c.fill();ell(c,0,my+headR*.18,headR*.14,headR*.07,'#ff7675')}
  else if(talk>.05||emo==='surprised'||emo==='scared'){const o=emo==='surprised'||emo==='scared'?.35:0,mh=headR*Math.max(.06,Math.min(.38,talk*.38+o)),mw=headR*(.22+talk*.08);ell(c,0,my,mw,mh,'#7b1e1e');if(mh>headR*.12)ell(c,0,my+mh*.45,mw*.6,mh*.35,'#ff7675');c.fillStyle='#fff';c.fillRect(-mw*.6,my-mh,mw*1.2,Math.min(mh*.35,headR*.06))}
  else{c.beginPath();const cv=emo==='sad'?-1:emo==='angry'?-.6:emo==='happy'?1.4:.6;c.moveTo(-headR*.25,my);c.quadraticCurveTo(0,my+cv*headR*.22,headR*.25,my);c.stroke()}
  if(emo==='sad'){const tf=(t*1.2)%1;ell(c,-ex,ey+headR*.25+tf*headR*.6,headR*.06,headR*.09,'rgba(100,180,255,.9)')}
  // hats
  if(L.hat==='pakol'){ell(c,0,-headR*.78,headR*1.05,headR*.35,L.hatC);ell(c,0,-headR*.95,headR*.95,headR*.3,L.hatC);c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=headR*.05;c.beginPath();c.ellipse(0,-headR*.75,headR,headR*.28,0,0,Math.PI);c.stroke()}
  if(L.hat==='turban'){const tc=L.hatC;ell(c,0,-headR*.72,headR*1.12,headR*.5,tc);c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=headR*.06;for(let k=0;k<3;k++){c.beginPath();c.ellipse(0,-headR*(.55+k*.18),headR*(1.05-k*.12),headR*.2,-.2,0,Math.PI);c.stroke()}c.fillStyle=tc;c.beginPath();c.moveTo(headR*.6,-headR*.7);c.quadraticCurveTo(headR*1.3,-headR*.2,headR*1.1,headR*.5);c.lineTo(headR*.85,headR*.45);c.quadraticCurveTo(headR*1,-headR*.1,headR*.5,-headR*.5);c.fill()}
  if(L.hat==='cap'){c.beginPath();c.ellipse(0,-headR*.62,headR*.92,headR*.55,0,Math.PI,0);c.fillStyle=L.hatC==='#2d3436'?'#f5f6fa':L.hatC;c.fill()}
  if(L.hat==='dupatta'||L.hat==='hijab'){c.beginPath();c.ellipse(0,-headR*.25,headR*1.12,headR*.95,0,Math.PI*1.02,-Math.PI*.02);c.lineWidth=headR*.22;c.strokeStyle=L.hatC==='#2d3436'?'#e84393':L.hatC;c.stroke()}
  c.restore();c.restore();c.restore();
  return{x,y:gy-jump-legL-bodyH-headR*2.4,headR};
}

/* ---------- comedy / effect overlays ---------- */
function burst(c,x,y,R,text,col,t){c.save();c.translate(x,y);c.rotate(Math.sin(t*6)*.08);const sc=1+Math.sin(t*10)*.06;c.scale(sc,sc);c.beginPath();for(let i=0;i<20;i++){const a=i/20*TAU,r=i%2?R*.7:R;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fillStyle=col;c.fill();c.lineWidth=R*.06;c.strokeStyle='#1e1e1e';c.stroke();c.fillStyle='#1e1e1e';c.font=`900 ${R*.42}px Impact,Arial Black,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,0);c.restore()}
function fx(c,W,H,P,heads,t,lt){
  const h0=heads.find(h=>h.spk)||heads[0];if(!h0)return;
  const e=P.emotion,a=P.action;
  if(e==='laugh'){for(let k=0;k<3;k++){const ph=(t*1.2+k/3)%1;c.globalAlpha=1-ph;c.fillStyle='#f9ca24';c.font=`900 ${H*.05*(1+ph*.4)}px Arial Black,sans-serif`;c.textAlign='center';c.fillText('HA',h0.x+(k-1)*h0.headR*1.6,h0.y-ph*H*.12);c.globalAlpha=1}}
  if(e==='angry'){for(let k=0;k<2;k++){const ph=(t*1.5+k/2)%1;ell(c,h0.x+(k?1:-1)*h0.headR*(.8+ph*.4),h0.y+h0.headR*.4-ph*H*.08,h0.headR*(.2+ph*.3),h0.headR*(.15+ph*.25),`rgba(255,255,255,${.8*(1-ph)})`)}}
  if(e==='surprised'||e==='scared'){c.fillStyle='#e74c3c';c.font=`900 ${H*.09}px Arial Black,sans-serif`;c.textAlign='center';c.fillText(e==='scared'?'!!':'!',h0.x+h0.headR*1.6,h0.y+Math.sin(t*12)*H*.01)}
  if(a==='sleep'){for(let k=0;k<3;k++){const ph=(t*.6+k/3)%1;c.globalAlpha=1-ph;c.fillStyle='#fff';c.font=`700 ${H*(.03+ph*.03)}px sans-serif`;c.fillText('Z',h0.x+h0.headR+ph*H*.08,h0.y-ph*H*.1);c.globalAlpha=1}}
  if(a==='think'){ell(c,h0.x+h0.headR*1.4,h0.y-h0.headR*.2,h0.headR*.12,h0.headR*.12,'#fff');ell(c,h0.x+h0.headR*1.8,h0.y-h0.headR*.7,h0.headR*.2,h0.headR*.2,'#fff');ell(c,h0.x+h0.headR*2.6,h0.y-h0.headR*1.5,h0.headR*.7,h0.headR*.5,'#fff');c.fillStyle='#333';c.font=`700 ${h0.headR*.6}px sans-serif`;c.textAlign='center';c.fillText('?',h0.x+h0.headR*2.6,h0.y-h0.headR*1.35)}
  if((a==='fall'||a==='fight')&&lt>.25&&lt<1.4)burst(c,W*.5,H*.3,H*.12,a==='fall'?'BOOM!':'POW!',a==='fall'?'#f9ca24':'#ff7f50',t);
}

/* ---------- main draw ---------- */
const lookCache=new Map();
function getLook(name,chars){const k=name||'_';if(!lookCache.has(k)){const ch=(chars||[]).find(c=>c.name===name);lookCache.set(k,look(name||'Narrator '+k,ch&&ch.look))}return lookCache.get(k)}
function draw(c,W,H,o){
  // o: {plan,i,t,lt,p,dur,level,chars,talkSyn}
  const P=o.plan||{},t=o.t,lt=o.lt,set=P.set||'village';
  const comedy=P.emotion==='laugh'||P.action==='fall'||P.action==='fight';
  // camera
  let z=1.04+o.p*.08,shx=0,shy=0;
  if(lt<.35)z+=(.35-lt)*.25;
  if((P.action==='fall'||P.action==='fight')&&lt>.25&&lt<.8){shx=Math.sin(t*70)*H*.012;shy=Math.cos(t*60)*H*.01}
  if(P.weather==='storm'&&(t*1.3%3)<.12){shx+=Math.sin(t*90)*H*.006}
  c.save();c.translate(W/2+shx,H/2+shy);c.scale(z,z);c.translate(-W/2,-H/2);
  const gy=background(c,W,H,P,t,o.i);
  // characters
  let who=(P.who&&P.who.length?P.who:[null]).slice(0,3);
  const n=who.length,S=H*(W<H?.55:.62),heads=[];
  who.forEach((name,k)=>{
    const L=getLook(name,o.chars);let x=W*(n===1?.5:n===2?(k?.66:.34):(.22+k*.28));
    const spk=P.speaker?name===P.speaker:k===0;
    let act=P.action||'talk';if(!spk&&(act==='fall'||act==='sleep'))act='talk';
    if(act==='walk'||act==='run'){const sp=act==='run'?.35:.12;x=((x/W-.35+lt*sp)%1.4+1.4)%1.4*W-W*.2+W*.35-W*.35;x=W*.15+((lt*sp*W+k*W*.25)%(W*.8))}
    const face=n>1?(k<n/2?1:-1):(act==='walk'||act==='run'?1:1);
    const emo=spk?(P.emotion||'neutral'):(P.emotion==='laugh'?'laugh':P.emotion==='angry'?'surprised':P.emotion==='sad'?'sad':'neutral');
    const talk=spk&&act!=='sleep'?(o.level!=null?o.level:o.talkSyn||0):0;
    const hd=person(c,x,gy+(k%2)*H*.02,S,L,{t:t+k*.37,lt,act,emo,talk,face});hd.spk=spk;heads.push(hd);
  });
  fx(c,W,H,P,heads,t,lt);
  weather(c,W,H,P.weather,t);
  c.restore();
  // vignette
  const vg=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=vg;c.fillRect(0,0,W,H);
  if(comedy&&lt<.15){c.fillStyle=`rgba(255,255,255,${.5*(1-lt/.15)})`;c.fillRect(0,0,W,H)}
}
window.Anim={parse,draw,look,reset:()=>lookCache.clear(),SETS:Object.keys(V.set).filter(k=>k!=='night')};
})();
