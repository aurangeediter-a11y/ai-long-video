// Outlined 2D cartoon characters, drawn in code. Units: feet at y=0, about 190 tall, y up is negative (canvas).
const INK='#2a1d47',TAU=Math.PI*2;
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
let O=3.2;
function paint(c,path,fill){c.beginPath();path(c);c.fillStyle=fill;c.fill();c.lineWidth=O;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}
function limb(c,a,b,d,w,col){const p=()=>{c.beginPath();const m=.62;c.moveTo(...a);c.lineTo(a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m);c.quadraticCurveTo(b[0],b[1],b[0]+(d[0]-b[0])*(1-m),b[1]+(d[1]-b[1])*(1-m));c.lineTo(...d)};c.lineCap='round';c.lineJoin='round';
  p();c.lineWidth=w+O*2;c.strokeStyle=INK;c.stroke();p();c.lineWidth=w;c.strokeStyle=col;c.stroke();
  c.save();c.translate(-w*.2,-w*.08);p();c.lineWidth=w*.28;c.strokeStyle='rgba(255,255,255,.16)';c.stroke();c.restore()}
function elbow(a,d,bend,len){const mx=(a[0]+d[0])/2,my=(a[1]+d[1])/2,dx=d[0]-a[0],dy=d[1]-a[1],L=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,len*len-L*L/4))*bend;return[mx-dy/L*h,my+dx/L*h]}
function hand(c,[x,y],col,ang=0,open){c.save();c.translate(x,y);c.rotate(ang);
  if(open===1)for(const [a,l] of [[-.55,12],[-.15,14],[.25,13]]){c.save();c.rotate(a);paint(c,c=>c.roundRect(-3,-l-3,6,l,3),col);c.restore()}
  paint(c,c=>c.ellipse(0,0,8.2,8.6,0,0,TAU),col);
  if(open===2)paint(c,c=>c.roundRect(-3,-19,6,16,3),col);if(open){c.beginPath();c.arc(0,-3,6,0,TAU);c.fillStyle=col;c.fill()}
  paint(c,c=>c.ellipse(7,1,3.4,5.2,.6,0,TAU),col);c.restore()}
export const EMO={
 angry:{brow:[4,.5],lid:.2,mouth:'grit'},scared:{brow:[-6,-.4],lid:0,mouth:'wavy',eye:1.2},tired:{brow:[1,-.2],lid:.48,mouth:'flat'},cry:{brow:[-1,-.45],lid:.3,mouth:'sad',tear:1},laugh:{brow:[-5,-.1],lid:.92,mouth:'smile'},
 neutral:{brow:[0,0],lid:.08,mouth:'flat'},happy:{brow:[-3,-.12],lid:0,mouth:'smile'},sad:{brow:[-1,-.38],lid:.28,mouth:'sad'},
 shock:{brow:[-8,-.15],lid:0,mouth:'o',eye:1.15},determined:{brow:[3,.34],lid:.16,mouth:'firm'},smirk:{brow:[0,.12],lid:.34,mouth:'smirk'},worried:{brow:[-3,-.3],lid:0,mouth:'wavy'}};
function hair(c,k,col,look,back){const R=34;
  if(back){
    if(k==='bun'){paint(c,c=>c.ellipse(0,-2,R+5,R+4,0,0,TAU),col);paint(c,c=>c.arc(-look*6,-R-9,15,0,TAU),col)}
    if(k==='pigtails')for(const s of[-1,1]){paint(c,c=>c.ellipse(s*(R+11),2,11,18,-s*.35,0,TAU),col);paint(c,c=>c.arc(s*(R+2),-10,5,0,TAU),'#ffd34d')}
    if(k==='long'){paint(c,c=>{c.moveTo(-R-6,-8);c.bezierCurveTo(-R-14,30,-R-8,52,-R+4,56);c.lineTo(R-4,56);c.bezierCurveTo(R+8,52,R+14,30,R+6,-8);c.closePath()},col)}
    if(k==='curly')for(let i=0;i<9;i++){const a=-Math.PI*1.1+i*Math.PI*1.2/8;paint(c,c=>c.arc(Math.cos(a)*(R+3),Math.sin(a)*(R+3),12,0,TAU),col)}
    if(k==='granny'){paint(c,c=>c.ellipse(0,-2,R+5,R+4,0,0,TAU),col);paint(c,c=>c.arc(0,-R-8,12,0,TAU),col)}
    if(k==='old')for(const s of[-1,1])paint(c,c=>c.ellipse(s*(R-1),0,9,14,0,0,TAU),col);
    return}
  const o=look*5;
  if(k==='tuft')paint(c,c=>{c.moveTo(-R-1,-4);c.quadraticCurveTo(-R-6,-34,-12,-R-6);c.quadraticCurveTo(-8+o,-R-22,8+o,-R-19);c.quadraticCurveTo(4+o,-R-12,10,-R-8);c.quadraticCurveTo(R+8,-32,R+1,-6);c.quadraticCurveTo(R-4,-20,18+o,-22);c.quadraticCurveTo(8+o,-14,2+o,-23);c.quadraticCurveTo(-14+o,-12,-20+o,-20);c.quadraticCurveTo(-R+3,-16,-R-1,-4);c.closePath()},col);
  if(k==='bun'||k==='pigtails'||k==='long'||k==='granny')paint(c,c=>{c.moveTo(-R-3,2);c.bezierCurveTo(-R-8,-R-18,R+8,-R-18,R+3,2);c.quadraticCurveTo(R-4,-16,12+o,-24);c.quadraticCurveTo(-10+o,-12,-R-3,2);c.closePath()},col);
  if(k==='tuft'||k==='bun'||k==='pigtails'){c.beginPath();c.moveTo(-22,-29);c.quadraticCurveTo(-12,-39,2,-37);c.lineWidth=4;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.22)';c.stroke()}
  if(k==='short')paint(c,c=>{c.moveTo(-R-2,-2);c.bezierCurveTo(-R-6,-R-14,R+6,-R-14,R+2,-2);c.quadraticCurveTo(R-3,-17,R-9,-20);c.lineTo(-R+9,-20);c.quadraticCurveTo(-R+3,-17,-R-2,-2);c.closePath()},col);
  if(k==='curly'){for(const x of[-22,-8,7,21])paint(c,c=>c.arc(x+o,-27+Math.abs(x)*.18,10.5,0,TAU),col)}
  if(k==='cap'){paint(c,c=>{c.moveTo(-R-3,-12);c.quadraticCurveTo(-R,-R-9,0,-R-9);c.quadraticCurveTo(R,-R-9,R+3,-12);c.closePath()},col);paint(c,c=>c.ellipse(look*20,-12,26,6,0,0,TAU),shade(col,-.25))}
  if(k==='old'){paint(c,c=>{c.moveTo(-R-5,-13);c.quadraticCurveTo(-R+2,-40,o,-41);c.quadraticCurveTo(R-2,-40,R+5,-13);c.quadraticCurveTo(o,-23,-R-5,-13);c.closePath()},'#8a4b3a');paint(c,c=>c.roundRect(-R-9+o*1.4,-17,2*R+18,7,4),'#74392c')}
}
function tears(c,E,o,t){if(E.tear)for(const s of[-1,1]){const y=12+((t*22+s*9+30)%26);paint(c,c=>c.ellipse(o+s*13,y,3.2,5,0,0,TAU),'#6cc6ff')}}
// mo: o = opening 0..1, w = width -1 (round) .. 1 (wide), te = teeth, to = tongue
function talkMouth(c,x,y,mo,e){const h=Math.max(.6,mo.o*13.5),w=(10+mo.w*3.9)*(e==='laugh'||e==='happy'?1.1:1),cv=e==='sad'||e==='cry'||e==='worried'||e==='scared'?2.2:e==='angry'||e==='determined'?1:-2.6;c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  const p=()=>{c.beginPath();c.moveTo(-w,cv*.7);c.bezierCurveTo(-w*.55,-h*.42-Math.max(0,cv)*.6,w*.55,-h*.42-Math.max(0,cv)*.6,w,cv*.7);c.bezierCurveTo(w*.72,h*1.05-cv*.4,-w*.72,h*1.05-cv*.4,-w,cv*.7);c.closePath()};
  p();c.fillStyle='#7d2440';c.fill();c.save();p();c.clip();if(mo.to>.05){c.fillStyle='#f07f8f';c.beginPath();c.ellipse(0,h*.95-mo.to*h*.35,w*.62,h*.5,0,0,TAU);c.fill()}if(mo.te>.05&&h>1.6){c.fillStyle='#fff';c.fillRect(-w,-h*.6-3,w*2,3+h*.24+mo.te*Math.min(3.4,h*.4))}c.restore();p();c.lineWidth=3;c.strokeStyle=INK;c.stroke();c.restore()}
function face(c,e,look,t,k,skin,still,seed,mo,gx=0,ac={}){const s0=seed;const E=EMO[e]||EMO.neutral,o=look*12.5,sq=1-Math.abs(look)*.13,bt=t+seed*1.7+Math.sin(t*.31+seed)*.6,cyc=((bt%3.1)+3.1)%3.1,bl=!still&&(cyc<.13||ac.blink)?1:0,lid=Math.max(E.lid,bl*.98),es=E.eye||1;
  for(const s of[-1,1]){const x=o+s*12.5*sq;c.save();c.translate(x,1);
    if(bl){c.beginPath();c.moveTo(-6,2);c.quadraticCurveTo(0,6,6,2);c.lineWidth=3.2;c.lineCap='round';c.strokeStyle=INK;c.stroke()}
    else{c.beginPath();c.rect(-11,-13+26*lid*es*.8,22,40);c.save();c.clip();c.beginPath();c.ellipse(gx*1.8,0,6.6*es,10*es,0,0,TAU);c.fillStyle=INK;c.fill();c.fillStyle='#fff';c.beginPath();c.arc(2+look+gx*1.6,-4,2.7*es,0,TAU);c.arc(-2.2+gx,3.6,1.3,0,TAU);c.fill();c.restore();
      if(lid>.12){const y=-13+26*lid*es*.8;c.beginPath();c.moveTo(-8.5,y);c.lineTo(8.5,y);c.lineWidth=3.2;c.lineCap='round';c.strokeStyle=INK;c.stroke()}}
    c.save();c.translate(0,-16+E.brow[0]+(lid>.3?2:0)-(mo?mo.o*2.2+(mo.b||0)*2.5:0)-(ac.brow||0)*(s>0?1.3:.8));c.rotate(s*-E.brow[1]*-1*(-1));c.beginPath();c.moveTo(-7.5,1);c.quadraticCurveTo(0,-3,7.5,1);c.lineWidth=k==='old'?5.5:3.8;c.lineCap='round';c.strokeStyle=k==='old'?'#cfd3dd':INK;c.stroke();c.restore();
    c.fillStyle='rgba(240,90,90,.24)';c.beginPath();c.ellipse(s*8,14,6,3.6,0,0,TAU);c.fill();c.restore()}
  if(k==='old'||k==='granny'){c.strokeStyle='#5a4632';c.lineWidth=2.6;for(const s of[-1,1]){c.beginPath();c.arc(o+s*12.5*sq,1,11.5,0,TAU);c.stroke()}c.beginPath();c.moveTo(o-2,0);c.lineTo(o+2,0);c.stroke()}
  if(k==='old'){    paint(c,c=>{c.moveTo(o,12);c.bezierCurveTo(o-12,10,o-20,16,o-21,22);c.bezierCurveTo(o-12,24,o-4,22,o,18);c.bezierCurveTo(o+4,22,o+12,24,o+21,22);c.bezierCurveTo(o+20,16,o+12,10,o,12);c.closePath()},'#e9ecf2')}
  if(mo&&mo.v>.02){talkMouth(c,o,k==='old'?25:20,mo,e);return tears(c,E,o,t,s0)}
  c.save();c.translate(o,k==='old'?24:20);c.lineWidth=3.4;c.lineCap='round';c.strokeStyle=INK;c.beginPath();
  switch(E.mouth){case'smile':c.moveTo(-9,-3);c.quadraticCurveTo(0,11,9,-3);c.closePath();c.fillStyle='#7d2440';c.fill();c.stroke();break;case'o':c.ellipse(0,2,4.6,6.4,0,0,TAU);c.fillStyle='#7d2440';c.fill();c.stroke();break;
   case'sad':c.moveTo(-7,3);c.quadraticCurveTo(0,-4,7,3);c.stroke();break;case'firm':c.moveTo(-7,1);c.lineTo(7,-1);c.stroke();break;case'smirk':c.moveTo(-7,0);c.quadraticCurveTo(3,6,10,-4);c.stroke();break;
   case'grit':paint(c,c=>c.roundRect(-9,-4,18,8,3),'#fff');c.beginPath();for(const x of[-4,0,4]){c.moveTo(x,-4);c.lineTo(x,4)}c.lineWidth=1.6;c.stroke();break;
   case'wavy':c.moveTo(-8,1);c.quadraticCurveTo(-4,-4,0,1);c.quadraticCurveTo(4,5,8,0);c.stroke();break;default:c.moveTo(-5,0);c.lineTo(5,0);c.stroke()}c.restore();tears(c,E,o,t,s0)}
// hand-held objects, about 40 units across
const PR={
 watch(c){c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(16,-26,22,-6);c.lineWidth=2.6;c.strokeStyle='#a9781c';c.stroke();paint(c,c=>c.rect(-3,-17,6,6),'#e0a92e');paint(c,c=>c.arc(0,0,13,0,TAU),'#f3bd3c');c.beginPath();c.arc(0,0,8.8,0,TAU);c.fillStyle='#fffbe8';c.fill();c.beginPath();c.moveTo(0,-6);c.lineTo(0,0);c.lineTo(4,2);c.lineWidth=2;c.strokeStyle=INK;c.stroke()},
 phone(c){paint(c,c=>c.roundRect(-9,-16,18,32,4),'#2f3b57');c.fillStyle='#8fe0ff';c.fillRect(-6.5,-12,13,22);c.fillStyle='#fff';c.fillRect(-4,-8,8,3);c.fillRect(-4,-2,6,3)},
 money(c){for(const a of[-.25,0,.25]){c.save();c.rotate(a);paint(c,c=>c.roundRect(-18,-10,36,20,2),'#5dbb63');paint(c,c=>c.arc(0,0,5,0,TAU),'#d9f5cf');c.restore()}},
 box(c){paint(c,c=>c.roundRect(-18,-13,36,27,3),'#c98d50');paint(c,c=>c.rect(-4,-13,8,27),'#ecd19b')},
 gift(c){paint(c,c=>c.roundRect(-16,-10,32,25,3),'#e4574f');paint(c,c=>c.rect(-3.5,-10,7,25),'#ffd34d');for(const s of[-1,1])paint(c,c=>c.ellipse(s*7,-14,7,4,s*.5,0,TAU),'#ffd34d')},
 cup(c){c.beginPath();c.arc(11,1,6,0,TAU);c.lineWidth=3.4;c.strokeStyle=INK;c.stroke();paint(c,c=>c.roundRect(-10,-9,20,20,4),'#f6f1e4');paint(c,c=>c.ellipse(0,-9,10,3,0,0,TAU),'#7a4a2b')},
 book(c){paint(c,c=>c.roundRect(-17,-13,34,26,3),'#4b6fd6');paint(c,c=>c.rect(-14,-10,13,20),'#fffbe8');paint(c,c=>c.rect(1,-10,13,20),'#fffbe8')},
 letter(c){paint(c,c=>c.rect(-18,-12,36,24),'#fff8e6');c.beginPath();c.moveTo(-18,-12);c.lineTo(0,3);c.lineTo(18,-12);c.lineWidth=2.6;c.stroke();paint(c,c=>c.arc(0,3,4,0,TAU),'#d94747')},
 key(c){paint(c,c=>c.rect(-2.5,0,5,20),'#f3bd3c');paint(c,c=>c.rect(2,12,7,4),'#f3bd3c');paint(c,c=>c.arc(0,-6,9,0,TAU),'#f3bd3c');paint(c,c=>c.arc(0,-6,3.6,0,TAU),'#fff8e6')},
 weight(c){paint(c,c=>c.rect(-18,-3,36,6),'#aab4c4');for(const s of[-1,1]){paint(c,c=>c.roundRect(s*18-5,-15,10,30,3),'#3c4358');paint(c,c=>c.roundRect(s*26-3,-10,6,20,2),'#59637d')}},
 bag(c){c.beginPath();c.arc(0,-12,8,Math.PI,TAU);c.lineWidth=3.6;c.strokeStyle=INK;c.stroke();paint(c,c=>{c.moveTo(-15,-11);c.lineTo(15,-11);c.lineTo(18,16);c.lineTo(-18,16);c.closePath()},'#58b368')},
 ball(c){paint(c,c=>c.arc(0,0,14,0,TAU),'#fff');paint(c,c=>c.arc(0,0,5,0,TAU),INK);for(let i=0;i<5;i++){const a=i*TAU/5;c.beginPath();c.moveTo(Math.cos(a)*5,Math.sin(a)*5);c.lineTo(Math.cos(a)*13,Math.sin(a)*13);c.lineWidth=2.4;c.stroke()}},
 trophy(c){for(const s of[-1,1]){c.beginPath();c.arc(s*11,-8,6,0,TAU);c.lineWidth=3;c.strokeStyle=INK;c.stroke()}paint(c,c=>{c.moveTo(-12,-17);c.lineTo(12,-17);c.quadraticCurveTo(11,3,0,5);c.quadraticCurveTo(-11,3,-12,-17);c.closePath()},'#ffcf3f');paint(c,c=>c.rect(-2.5,5,5,7),'#ffcf3f');paint(c,c=>c.roundRect(-9,12,18,6,2),'#7a4a2b')},
 food(c){paint(c,c=>c.ellipse(0,8,20,5,0,0,TAU),'#fff');paint(c,c=>c.arc(0,4,14,Math.PI,TAU),'#e8a44c');paint(c,c=>c.roundRect(-15,2,30,5,2.5),'#74b64a')},
 pill(c){c.save();c.rotate(-.6);paint(c,c=>c.roundRect(-15,-7,30,14,7),'#fff');paint(c,c=>c.roundRect(-15,-7,15,14,[7,0,0,7]),'#e4574f');c.restore()},
 heart(c){paint(c,c=>{c.moveTo(0,15);c.bezierCurveTo(-28,-4,-13,-22,0,-8);c.bezierCurveTo(13,-22,28,-4,0,15);c.closePath()},'#ef4b5f')},
 bulb(c){paint(c,c=>c.arc(0,-5,13,0,TAU),'#ffe066');paint(c,c=>c.roundRect(-5,7,10,9,2),'#aab4c4')},
 clock(c){paint(c,c=>c.arc(0,0,16,0,TAU),'#e4574f');paint(c,c=>c.arc(0,0,11.5,0,TAU),'#fff');c.beginPath();c.moveTo(0,-8);c.lineTo(0,0);c.lineTo(6,2);c.lineWidth=2.6;c.stroke()}};
export const PROPS=Object.keys(PR);
export function drawProp(c,name,x,y,s=1,a=0,line=3.2){if(!PR[name])return;O=line;c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);c.lineCap='round';c.lineJoin='round';PR[name](c);c.restore();O=3.2}
// Each pose gives target positions for feet and hands; targets are blended, so nobody snaps between poses.
function pose(name,tt,dir,br,prop){const P={fl:[-13,-4],fr:[13,-4],hl:[-31,-55+br],hr:[31,-55-br*.6],ol:0,or:0,al:0,ar:0,lean:0,bob:0,bL:-1,bR:1};const side=(h,q,ang)=>{if(dir>0){P.hr=h(1);P.or=1;P.ar=ang}else{P.hl=h(-1);P.ol=1;P.al=-ang}};
  switch(name){
   case'hold':P.hl=[-6,-72+br];P.hr=[12,-74+br];break;
   case'press':P.hl=[-8,-78+br*.5];P.hr=[13,-80-Math.max(0,Math.sin(tt*2.2))**6*6];break;
   case'reach':P.lean=dir*(.1+.015*Math.sin(tt*2));side(q=>[q*62,-112+br*1.5],0,1.3);if(dir>0)P.hl=[-30,-62];else P.hr=[30,-62];P.fl[0]-=5;P.fr[0]+=5;break;
   case'point':P.lean=dir*.05;side(q=>[q*(57+Math.sin(tt*3)*2),-104+br],0,1.5);break;
   case'shock':P.hl=[-43+Math.sin(tt*17)*.8,-127+br*2];P.hr=[43+Math.sin(tt*19)*.8,-127-br*2];P.ol=P.or=1;P.al=-.35;P.ar=.35;P.lean=-dir*.06;break;
   case'wave':{const w=Math.sin(tt*8.5)*.34;P.hr=[60+w*17,-124-Math.abs(w)*4];P.or=1;P.ar=.15+w;P.lean=-.03;break}
   case'cheer':{const j=Math.abs(Math.sin(tt*5.4));P.bob=-j*15;P.hl=[-41+Math.sin(tt*10)*3,-140+j*9];P.hr=[41+Math.sin(tt*10)*3,-140+j*9];P.ol=P.or=1;P.al=-.3;P.ar=.3;P.fl[1]-=j*4;P.fr[1]-=j*4;break}
   case'think':P.hr=[22,-101+Math.sin(tt*2.6)*2];P.ar=-.3;P.hl=[-18,-68];P.lean=.03*Math.sin(tt*.9);break;
   case'lift':{const q=(1-Math.cos(tt*2.2))/2;P.hl=[-24,-108-q*46];P.hr=[24,-108-q*46];P.bob=(1-q)*4;break}
   case'push':{P.lean=dir*(.2+.03*Math.sin(tt*5));const w=Math.sin(tt*5)*2.5;P.hr=[dir*52,-84+w];P.hl=[dir*50,-72-w];P.ol=P.or=1;P.al=P.ar=dir*1.4;P.bL=P.bR=dir;P.fl[0]-=dir*12;P.fr[0]-=dir*4;break}
   case'fall':P.lean=dir*.32+Math.sin(tt*9)*.05;P.hl=[-52,-112+Math.sin(tt*14)*9];P.hr=[52,-116-Math.sin(tt*13)*9];P.ol=P.or=1;P.al=-.9;P.ar=.9;P.fl=[-20,-8];P.fr=[22,-16];break;
   case'sit':P.bob=22;P.fl=[-20,-26];P.fr=[20,-26+Math.max(0,Math.sin(tt*3))*-3];P.hl=[-22,-60+br];P.hr=[22,-60+br];break;
   case'sad':P.hl=[-20,-50+br];P.hr=[20,-50+br];P.lean=.035*Math.sin(tt*.8);P.bob=2;break;
   case'run':case'walk':{const r=name==='run',f=tt*(r?11:5.6),A=r?27:16,s=Math.sin(f),k=Math.cos(f);P.lean=dir*(r?.17:.045);P.fl=[-3+s*A,-4-Math.max(0,k*dir)*(r?24:10)];P.fr=[3-s*A,-4-Math.max(0,-k*dir)*(r?24:10)];P.bob=-Math.abs(k)*(r?8:3.4)+(r?2:1);
     if(r&&!prop){P.hl=[-20-s*24,-80+Math.abs(s)*-6];P.hr=[20+s*24,-80+Math.abs(s)*-6]}else{P.hl=[-23-s*14,-58-Math.abs(s)*3];P.hr=[23+s*14,-58-Math.abs(s)*3]}break}
   // hand gestures used while speaking
   case'g0':P.hl=[-35,-80];P.hr=[36,-82];P.ol=P.or=1;P.al=-.9;P.ar=.9;break;
   case'g1':side(q=>[q*34,-122],0,.1);if(dir>0)P.hl=[-29,-60];else P.hr=[29,-60];break;
   case'g2':P.hr=[8,-84];P.hl=[-30,-62];P.ar=-.4;break;
   case'g3':P.hl=[-44,-98];P.hr=[44,-98];P.ol=P.or=1;P.al=-1.1;P.ar=1.1;P.bob=-2;break;
   case'g4':side(q=>[q*50,-92],0,1.2);P.lean=dir*.05;break}
  return P}
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},mixP=(A,B,k)=>{if(k<=0)return A;const o={};for(const q in A)o[q]=Array.isArray(A[q])?[A[q][0]+(B[q][0]-A[q][0])*k,A[q][1]+(B[q][1]-A[q][1])*k]:q==='ol'||q==='or'||q==='bL'||q==='bR'?(k>.5?B[q]:A[q]):A[q]+(B[q]-A[q])*k;return o};
// gestures for speech. d: side of the listener (-1 left, 1 right). near = hand on that side, far = the other one
function act(kind,d,tt,e){const near=(x,y,o=1,a=0)=>({h:[d*x,y],o,a:d*a}),far=(x,y,o=0,a=0)=>({h:[-d*x,y],o,a:-d*a});let N=near(30,-58,0),F=far(30,-58),head={},bob=0,lean=0;const b=e*4;
 switch(kind){
  case'open':N=near(39,-86-b,1,.95);F=far(39,-84-b,1,.95);break;
  case'side':N=near(43,-92-b,1,1.05);break;
  case'other':F=far(42,-90-b,1,1.05);break;
  case'low':N=near(35,-68-b*.6,1,1.3);F=far(35,-68-b*.6,1,1.3);break;
  case'up':N=near(56,-117-b,1,.5);F=far(56,-115-b,1,.5);bob=-3;break;
  case'wide':{N=near(56,-104-b,1,.8);F=far(56,-104-b,1,.8);bob=-2;break}
  case'me':N=near(3,-82-b*.4,0,-.9);head={nod:.5};break;
  case'you':N=near(54,-99-b*.6,2,1.45);lean=d*.045;break;
  case'jab':N=near(52+Math.max(0,Math.sin(tt*13))*5,-106+Math.max(0,Math.sin(tt*13))*4,2,1.2);F=far(27,-62);lean=d*.08;break;
  case'fist':N=near(45,-103-b*1.5,0,.1);head={nod:.8};break;
  case'one':N=near(54,-112-b*.7,2,.08);break;
  case'stop':N=near(58,-108-b*.4,1,.12);lean=-d*.02;break;
  case'no':N=near(55+Math.sin(tt*10)*6,-105,1,.1+Math.sin(tt*10)*.25);head={shake:1};break;
  case'ask':N=near(47,-95-b,1,1.15);F=far(47,-93-b,1,1.15);head={tilt:1,brow:3};bob=-1.5;break;
  case'think':N=near(23,-101,0,-.4);head={tilt:.8,up:1};break;
  case'plead':N=near(5,-91-b*.5,3,-.12);F=far(5,-91-b*.5,3,-.12);head={tilt:.5};lean=d*.04;break;
  case'shield':N=near(47,-110,1,-.1);F=far(45,-104,1,-.1);lean=-d*.07;break;
  case'wave':N=near(63+Math.sin(tt*9)*6,-120,1,.1+Math.sin(tt*9)*.35);break}
 return{L:d<0?N:F,R:d<0?F:N,head,bob,lean}}
const over=x=>{x=Math.max(0,Math.min(1,x));const k=1.4;return 1+(k+1)*(x-1)**3+k*(x-1)**2};
/* a.yaw: body direction, 0 = to the viewer, PI = away. a.gait: {w 0..1, ph steps, amp, run, rev}.
   a.talk: null or {t,left,e loudness,mo mouth,G gestures}. a.nod: 0..1 while listening. a.from/a.k: pose to blend out of.
   a.puff 0..1: out of breath. a.lis: feeling of the one who is speaking to this character. */
export function drawCharacter(c,L,a,t,seed=0){
  const st=a.still,tt=st?0:t,look0=a.look||0,yaw=a.yaw||0,sy=Math.sin(yaw),cy=Math.cos(yaw),cw=Math.abs(cy),away=cy<-.3,W=a.gait?a.gait.w:0,run=W>0&&a.gait.run,dir=W>.3&&Math.abs(sy)>.3?(sy<0?-1:1):look0<0?-1:1,br=st?0:Math.sin(t*2.1+seed)*1.2,kid=L.scale<.8,sh=-103,T=a.talk,emo=a.emotion,name=a.pose==='walk'||a.pose==='run'?'stand':a.pose;
  let P=pose(name,tt,dir,br,a.prop);if(a.from&&a.k<1)P=mixP(pose(a.from,tt,dir,br,a.prop),P,over(a.k));
  let head={},shake=0,tilt=0,brow=0,lift=0;const both=name==='hold'||name==='press'||name==='lift'||name==='push',busy=['lift','fall','push'].includes(name);
  // arms swing against the legs, bent when running
  const swing=(s,p)=>{const f=-Math.cos(TAU*(p-.04))*(a.gait.amp||1)*(run?27:20),bent=run?1:0,x=s*(23*cw+3)+sy*(f+(run?5:0))+(cw>.6?-s*Math.abs(f)*.12:0),y=(run?-77-Math.max(0,f)*.75+Math.max(0,-f)*.15:-57-Math.abs(f)*.2)-cy*f*(.12+.2*bent);return[x,y]};
  if(W>0&&!both){const g=a.gait,q=mixP(P,{...P,hl:swing(-1,g.ph),hr:swing(1,g.ph+.5),ol:0,or:0,al:0,ar:0,lean:0,bob:0},W);if(a.prop){q.hr=[P.hr[0]*(1-W)+(sy*14+17*cw)*W,P.hr[1]*(1-W)+(-68+Math.sin(TAU*2*g.ph)*1.5)*W]}P=q}
  if(T&&!busy&&!away){const G=T.G||[];let R=act('rest',dir,tt,T.e);const M=(A,B,k)=>{const m=(p,q)=>({h:[p.h[0]+(q.h[0]-p.h[0])*k,p.h[1]+(q.h[1]-p.h[1])*k],o:k>.45?q.o:p.o,a:p.a+(q.a-p.a)*Math.min(1,k)}),hk=Math.min(1,k),hd={};for(const z of['nod','shake','tilt','up','brow'])hd[z]=(A.head[z]||0)*(1-hk)+(B.head[z]||0)*hk;return{L:m(A.L,B.L),R:m(A.R,B.R),head:hd,bob:A.bob+(B.bob-A.bob)*k,lean:A.lean+(B.lean-A.lean)*k}};
    let S=R;for(const g of G){if(T.t<g.a)break;S=M(S,act(g.kind,dir,T.t-g.a,T.e),over((T.t-g.a)/.34));if(T.t>g.b)S=M(S,R,sm((T.t-g.b)/.35))}
    const k=sm(T.t/.22)*sm(T.left/.3+.1),free=1-W*.45,keep=both||!!a.prop&&name!=='reach'&&name!=='point';head=S.head;const q={...P,bob:P.bob+S.bob,lean:P.lean*.6+S.lean};
    if(!both){q.hl=S.L.h;q.ol=S.L.o;q.al=S.L.a;if(!keep){q.hr=S.R.h;q.or=S.R.o;q.ar=S.R.a}}
    if(name==='sit'){q.bob=P.bob;q.fl=P.fl;q.fr=P.fr;q.hl=[q.hl[0],q.hl[1]+6];if(!keep)q.hr=[q.hr[0],q.hr[1]+6]}
    P=mixP(P,q,k*free);shake=(head.shake||0)*k;tilt=(head.tilt||0)*k*dir*.1;brow=(head.brow||0)*k;lift=((head.up||0)*-2+(head.nod||0)*Math.max(0,Math.sin(T.t*6))*4)*k}
  // the feeling shows in the whole body
  let jx=0,drop=0,lb=0,hb=0;if(!st){if(emo==='scared'){jx=Math.sin(t*41)*.55;lb-=dir*.03}else if(emo==='angry'){lb+=dir*.035;jx=T?Math.sin(t*33)*.35*T.e:0}else if(emo==='sad'||emo==='cry'||emo==='tired'){drop=4;lb+=dir*.02;if(emo==='cry')hb=Math.max(0,Math.sin(t*9.5))*1.8}else if(emo==='laugh'){hb=-Math.abs(Math.sin(t*9))*3;tilt-=dir*.05}else if(emo==='happy'&&T)hb=-T.e*2.5;
    if(a.lis==='angry')lb-=dir*.05*(a.lk||0);else if(a.lis&&!T)lb+=dir*.025*(a.lk||0);if(a.jump)hb-=a.jump*9}
  let{fl,fr,hl,hr,ol,or,al,ar,bL,bR}=P,lean=P.lean+lb+(st?0:Math.sin(t*1.05+seed)*.01)+(T?dir*.02*T.e:0),bob=P.bob+hb*.6-(T?T.e*1.8:0),puff=a.puff||0;if(st)bob=P.bob;
  const shift=st||W>.5||name==='sit'?0:Math.sin(t*.55+seed*2)*2.4;let sway=shift+jx;
  if(puff>0){const q=Math.sin(t*8.5);lean+=dir*.17*puff;bob+=(4+q*2.2)*puff;if(!T&&!a.prop&&!both){hl=[hl[0]+(-15-hl[0])*puff,hl[1]+(-46-hl[1])*puff];hr=[hr[0]+(15-hr[0])*puff,hr[1]+(-46-hr[1])*puff]}}
  // legs: each foot rests on one spot of the ground, then swings to the next one
  let feet=null;if(W>0){const g=a.gait,A=(g.amp||1)*(run?26:27),duty=run?.35:.6,f=p=>{p=((p%1)+1)%1;if(p<duty){const u=p/duty;return{x:A-2*A*u,y:0,r:(u<.22?-.38*(1-u/.22):u>.62?(u-.62)/.38*.75:0)*(g.rev?.4:1)}}const u=(p-duty)/(1-duty),e=u*u*(3-2*u);return{x:-A+2*A*e,y:-Math.sin(Math.PI*Math.min(1,u*1.08))*(run?25:11)*(run?1-u*.35:1),r:.75*(1-u)*(1-u*.5)-.38*Math.max(0,u-.5)*2}},l=f(g.ph),r=f(g.ph+.5);feet=[l,r];
    const q=TAU*2;bob=bob*(1-W)+W*(run?Math.cos(q*(g.ph-.175))*5-5:-Math.cos(q*(g.ph-.3))*2.6+.4);sway=sway*(1-W)+W*Math.sin(TAU*(g.ph-.05))*-2.4*cw;lean=lean*(1-W*.5)+W*sy*(run?.17:.05)*(g.rev?-1:1)}
  const settle=a.from&&a.k<1?Math.sin(a.k*Math.PI)*.03:0,sq=1-settle+(st?0:Math.sin(t*2.1+seed)*.004);
  c.save();c.translate(sway*.3,bob);c.scale(2-sq,sq);
  const legs=[-1,1].map(s=>{const b=s<0?fl:fr,k=s*9*(.35+.65*cw),q=feet?feet[s<0?0:1]:null;let x=b[0]*(1-W)*(.55+.45*cw),y=b[1],rot=0,up=0;if(q){x+=W*(k*1.05+Math.max(-1,Math.min(1,sy*1.09))*q.x);y=y*(1-W)+W*(-4+q.y-cy*-q.x*.2);rot=q.r*W;up=q.y}return{s,hip:[k+sway,-58],f:[x,y-bob],rot,up,z:q?q.x*cy:0}});
  const nearS=sy>0?-1:1;legs.sort((p,q)=>Math.abs(sy)>.3?(p.s===nearS?1:-1):p.z-q.z);
  for(const g of legs){const sd=Math.abs(sy)*(sy<0?-1:1),toe=W*sd+(1-W)*(sd*.8+g.s*.28*cw),ank=[g.f[0]-toe*1.5,g.f[1]-6-Math.max(0,g.rot)*5],dx=ank[0]-g.hip[0],dy=ank[1]-g.hip[1],D=Math.hypot(dx,dy)||1,far=D>56?56/D:1,an=[g.hip[0]+dx*far,g.hip[1]+dy*far],bend=Math.abs(sd)>.25?-sd*1.05:-g.s*.3-(W>0?-g.s*.1:0);
    limb(c,g.hip,elbow(g.hip,an,bend,W>0?27.2:28),an,16,g.s===nearS||cw>.75?L.legs:shade(L.legs,-.14));c.save();c.translate(an[0],an[1]+4);c.rotate(g.rot*(sd<0?-1:1)*Math.abs(sd));const rx=8.8+3.9*Math.abs(toe),ry=6.6+(1-Math.abs(sd))*(1.2+(W>0?Math.max(0,cy)*Math.max(0,-g.up)*.12:0)),x=toe*6.2;paint(c,c=>c.ellipse(x,-.5,rx,ry,0,0,TAU),L.shoe);c.beginPath();c.moveTo(x-rx*.72,3.4);c.lineTo(x+rx*.72,3.4);c.lineWidth=2.6;c.strokeStyle='rgba(255,255,255,.75)';c.stroke();c.restore()}
  c.translate(sway,0);c.translate(0,-56);c.rotate(lean);c.translate(0,56);
  const tw=.76+.24*cw,sx=s=>s*20*(.42+.58*cw)-(W>0?sy*Math.cos(TAU*(a.gait.ph+(s>0?.5:0)))*3*W:0),arm=(s,h,o,ang)=>{const S=[sx(s),sh+8],q=s<0?bL:bR,side=Math.abs(sy)>.55&&W>.2;const k=o===3?(s<0?-1:1)*-1:side?(sy>0?1:-1)*(run?.95:.42):(s<0?-1:1)*(q===s?.62:-.62);limb(c,S,elbow(S,h,side?k:k,30),h,14,shade(L.top,s===nearS||cw>.75?-.06:-.2));hand(c,h,L.skin,ang,o)};
  const front=name==='hold'||name==='press',held=()=>drawProp(c,a.prop,hr[0]+4,hr[1]+(a.prop==='bag'?22:4),1.05),stretch=(name==='reach'||name==='point')&&W<.3&&!T;
  const arms=[[-1,hl,ol,al],[1,hr,or,ar]],show=([s,h,o,g])=>{if(s>0&&a.prop&&!front&&name!=='lift'&&!stretch)held();arm(s,h,o,g)};
  if(name==='lift'){c.save();drawProp(c,a.prop||'weight',0,hl[1]-3,a.prop&&a.prop!=='weight'?1.8:1.9);c.restore()}
  // an arm goes in front of the body when the hand is over it, or when it is the near arm of someone seen from the side
  const ahead=([s,h])=>!front&&(stretch&&s===dir||(away?false:Math.abs(sy)>.55?s===nearS:Math.abs(h[0])<20*tw+3&&h[1]<-60));
  if(!front)arms.filter(q=>!ahead(q)).forEach(show);if(front&&away){arm(-1,hl,0,0);arm(1,hr,0,0)}
  // body
  c.save();c.scale(tw,1);const g=c.createLinearGradient(-26,0,28,0);g.addColorStop(0,shade(L.top,.1));g.addColorStop(.6,L.top);g.addColorStop(1,shade(L.top,-.2));
  paint(c,c=>{c.moveTo(-20,sh);c.quadraticCurveTo(0,sh-9,20,sh);c.quadraticCurveTo(27,sh+6,26,-56);c.quadraticCurveTo(0,-47,-26,-56);c.quadraticCurveTo(-27,sh+6,-20,sh);c.closePath()},g);
  if(kid){const f=W*Math.sin(TAU*a.gait?.ph*2||0)*2;paint(c,c=>{c.moveTo(-25,-64);c.lineTo(25,-64);c.lineTo(36+f,-38);c.quadraticCurveTo(0,-29,-36+f,-38);c.closePath()},L.top)}
  else{c.beginPath();c.moveTo(-26,-60);c.quadraticCurveTo(0,-51,26,-60);c.lineWidth=5;c.strokeStyle=shade(L.top,-.28);c.stroke()}
  if(L.scarf){if(!away){c.save();c.translate(14*cy-sy*4,sh+5);c.rotate((st?0:Math.sin(t*2.6+seed)*.07)-lean*1.4+W*sy*(run?.75:.35)+(W?Math.sin(TAU*2*a.gait.ph)*.1*W:0));paint(c,c=>c.roundRect(-5,-2,11,27,5),L.trim);c.restore()}paint(c,c=>c.roundRect(-20,sh-7,40,14,7),L.trim)}
  else if(away)paint(c,c=>c.ellipse(0,sh-1,15,4,0,0,TAU),L.trim);
  else{c.translate(sy*9,0);if(L.tie){paint(c,c=>{c.moveTo(-10,sh-3);c.lineTo(10,sh-3);c.lineTo(0,sh+22);c.closePath()},'#fff');paint(c,c=>{c.moveTo(-9,sh-2);c.lineTo(9,sh+8);c.lineTo(9,sh-2);c.lineTo(-9,sh+8);c.closePath()},'#b23b3b');for(const y of[-72,-62]){c.beginPath();c.arc(0,y,2.2,0,TAU);c.fillStyle=L.trim;c.fill()}}
   else if(L.apron)paint(c,c=>c.roundRect(-16+Math.abs(sy)*3,-88,32-Math.abs(sy)*6,40,7),L.trim);
   else paint(c,c=>c.ellipse(0,sh+2,15,6,0,0,TAU),L.trim)}
  c.restore();
  if(front&&!away){const f=sy*15;arm(-1,[hl[0]+f,hl[1]],0,0);arm(1,[hr[0]+f,hr[1]],0,0);if(a.prop)drawProp(c,a.prop,3+f,-83+br*.6,1.15);hand(c,[-7+f,-72+br],L.skin,0);if(name==='press')hand(c,[14+f,-94],L.skin,-.4)}
  const fore=front?[]:arms.filter(ahead),drawFore=()=>fore.forEach(q=>{if(stretch&&q[0]===dir&&a.prop){drawProp(c,a.prop,q[1][0]+dir*12,q[1][1]-6,1.1);arm(...q)}else show(q)});const top=fore.some(q=>q[1][1]<-100&&!stretch);if(!top)drawFore();
  // head: turns with the body, but never further than a neck allows
  const lo=Math.max(-.95,sy*1.02-.95),hi=Math.min(.95,sy*1.02+.95),look=Math.max(lo,Math.min(hi,look0+(shake?Math.sin(t*11)*.3*shake:0))),nod=(a.nod||0)*Math.max(0,Math.sin(t*5.2+seed))*3.2;
  c.save();c.translate(look*3+sy*3,sh-37+br*.5+nod+drop+lift+hb*.5-(T?T.e*1.8:0)-(W?Math.cos(TAU*2*(a.gait.ph-.38))*1.2*W:0));c.rotate((st?0:Math.sin(t*1.3+seed)*.022)+look*.03-lean*.55+tilt+(T?Math.sin(T.t*2.3+seed)*.035+dir*T.e*.03:0)+(a.nod?.03*dir:0)+(drop?dir*.05:0));const hs=kid?1.32:1.12;c.scale(hs,hs);if(kid)c.translate(0,-6);
  if(!away)hair(c,L.hair,L.hairCol,look,true);
  const hg=c.createRadialGradient(-10,-12,8,0,0,42);hg.addColorStop(0,shade(L.skin,.25));hg.addColorStop(.65,L.skin);hg.addColorStop(1,shade(L.skin,-.13));
  for(const s of[-1,1])if(!['pigtails','bun','long','granny','curly'].includes(L.hair))paint(c,c=>c.ellipse(s*33-look*4,3,6,8,0,0,TAU),L.skin);
  const jaw=T&&T.mo&&T.mo.v>.02?T.mo.o*2.4:0;paint(c,c=>c.ellipse(0,jaw*.5,34,35+jaw*.5,0,0,TAU),hg);
  if(away){nape(c,L.hair,L.hairCol)}else{const gz=st?0:(Math.sin(Math.floor(t/1.7+seed*.6)*12.9)*.5)*(T?.3:a.lis?.15:.6)+look*.5;face(c,emo,look,t,L.hair,L.skin,st,seed,T&&T.mo,gz,{blink:a.blink,brow});hair(c,L.hair,L.hairCol,look,false)}c.restore();if(top)drawFore();c.restore()}
// the back of the head
function nape(c,k,col){const R=34;if(k==='bald')return;if(k==='old'){paint(c,c=>{c.moveTo(-R-1,10);c.quadraticCurveTo(0,30,R+1,10);c.lineTo(R+2,-8);c.lineTo(-R-2,-8);c.closePath()},col);paint(c,c=>{c.moveTo(-R-5,-6);c.bezierCurveTo(-R,-48,R,-48,R+5,-6);c.quadraticCurveTo(0,2,-R-5,-6);c.closePath()},'#8a4b3a');return}
  if(k==='curly'){for(let i=0;i<11;i++){const a=i*TAU/11;paint(c,c=>c.arc(Math.cos(a)*(R-3),Math.sin(a)*(R-4)-4,13,0,TAU),col)}c.beginPath();c.ellipse(0,-4,R-1,R-3,0,0,TAU);c.fillStyle=col;c.fill();return}
  if(k==='pigtails')for(const s of[-1,1])paint(c,c=>c.ellipse(s*(R+11),2,11,18,-s*.35,0,TAU),col);
  const low=k==='long'?56:k==='cap'?14:24;paint(c,c=>{c.moveTo(-R-3,-4);c.bezierCurveTo(-R-6,-R-18,R+6,-R-18,R+3,-4);c.bezierCurveTo(R+5,low*.7,R-8,low+4,0,low);c.bezierCurveTo(-R+8,low+4,-R-5,low*.7,-R-3,-4);c.closePath()},col);
  if(k==='bun'||k==='granny')paint(c,c=>c.arc(0,-R-9,k==='bun'?15:12,0,TAU),col);if(k==='tuft')paint(c,c=>{c.moveTo(-10,-R-5);c.quadraticCurveTo(-4,-R-22,10,-R-18);c.quadraticCurveTo(4,-R-10,12,-R-4);c.closePath()},col);c.beginPath();c.moveTo(-20,-24);c.quadraticCurveTo(-8,-35,8,-34);c.lineWidth=4;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.18)';c.stroke()}
export const POSES=['stand','hold','press','reach','point','shock','wave','cheer','think','lift','push','fall','sit','talk','sad','run','walk'];
