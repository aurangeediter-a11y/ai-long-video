// Outlined 2D cartoon characters, drawn in code. Units: feet at y=0, about 190 tall, y up is negative (canvas).
const INK='#2a1d47',TAU=Math.PI*2;
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const O=3.2;
function paint(c,path,fill){c.beginPath();path(c);c.fillStyle=fill;c.fill();c.lineWidth=O;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}
function limb(c,a,b,d,w,col){const p=()=>{c.beginPath();c.moveTo(...a);c.quadraticCurveTo(b[0],b[1],...d)};c.lineCap='round';c.lineJoin='round';
  p();c.lineWidth=w+O*2;c.strokeStyle=INK;c.stroke();p();c.lineWidth=w;c.strokeStyle=col;c.stroke();
  c.save();c.translate(-w*.2,-w*.08);p();c.lineWidth=w*.28;c.strokeStyle='rgba(255,255,255,.16)';c.stroke();c.restore()}
function elbow(a,d,bend,len){const mx=(a[0]+d[0])/2,my=(a[1]+d[1])/2,dx=d[0]-a[0],dy=d[1]-a[1],L=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,len*len-L*L))*bend;return[mx-dy/L*h,my+dx/L*h]}
function hand(c,[x,y],col,ang=0,open){c.save();c.translate(x,y);c.rotate(ang);
  if(open)for(const [a,l] of [[-.55,12],[-.15,14],[.25,13]]){c.save();c.rotate(a);paint(c,c=>c.roundRect(-3,-l-3,6,l,3),col);c.restore()}
  paint(c,c=>c.ellipse(0,0,8.2,8.6,0,0,TAU),col);
  if(open){c.beginPath();c.arc(0,-3,6,0,TAU);c.fillStyle=col;c.fill()}
  paint(c,c=>c.ellipse(7,1,3.4,5.2,.6,0,TAU),col);c.restore()}
export const EMO={
 neutral:{brow:[0,0],lid:.08,mouth:'flat'},happy:{brow:[-3,-.12],lid:0,mouth:'smile'},sad:{brow:[-1,-.38],lid:.28,mouth:'sad'},
 shock:{brow:[-8,-.15],lid:0,mouth:'o',eye:1.15},determined:{brow:[3,.34],lid:.16,mouth:'firm'},smirk:{brow:[0,.12],lid:.34,mouth:'smirk'},worried:{brow:[-3,-.3],lid:0,mouth:'wavy'}};
function hair(c,k,col,look,back){const R=34;
  if(back){
    if(k==='bun'){paint(c,c=>c.ellipse(0,-2,R+5,R+4,0,0,TAU),col);paint(c,c=>c.arc(-look*6,-R-9,15,0,TAU),col)}
    if(k==='pigtails')for(const s of[-1,1]){paint(c,c=>c.ellipse(s*(R+11),2,11,18,-s*.35,0,TAU),col);paint(c,c=>c.arc(s*(R+2),-10,5,0,TAU),'#ffd34d')}
    if(k==='old')for(const s of[-1,1])paint(c,c=>c.ellipse(s*(R-1),0,9,14,0,0,TAU),col);
    return}
  const o=look*5;
  if(k==='tuft')paint(c,c=>{c.moveTo(-R-1,-4);c.quadraticCurveTo(-R-6,-34,-12,-R-6);c.quadraticCurveTo(-8+o,-R-22,8+o,-R-19);c.quadraticCurveTo(4+o,-R-12,10,-R-8);c.quadraticCurveTo(R+8,-32,R+1,-6);c.quadraticCurveTo(R-4,-20,18+o,-22);c.quadraticCurveTo(8+o,-14,2+o,-23);c.quadraticCurveTo(-14+o,-12,-20+o,-20);c.quadraticCurveTo(-R+3,-16,-R-1,-4);c.closePath()},col);
  if(k==='bun'||k==='pigtails')paint(c,c=>{c.moveTo(-R-3,2);c.bezierCurveTo(-R-8,-R-18,R+8,-R-18,R+3,2);c.quadraticCurveTo(R-4,-16,12+o,-24);c.quadraticCurveTo(-10+o,-12,-R-3,2);c.closePath()},col);
  if(k==='tuft'||k==='bun'||k==='pigtails'){c.beginPath();c.moveTo(-22,-29);c.quadraticCurveTo(-12,-39,2,-37);c.lineWidth=4;c.lineCap='round';c.strokeStyle='rgba(255,255,255,.22)';c.stroke()}
  if(k==='old'){paint(c,c=>{c.moveTo(-R-5,-13);c.quadraticCurveTo(-R+2,-40,o,-41);c.quadraticCurveTo(R-2,-40,R+5,-13);c.quadraticCurveTo(o,-23,-R-5,-13);c.closePath()},'#8a4b3a');paint(c,c=>c.roundRect(-R-9+o*1.4,-17,2*R+18,7,4),'#74392c')}
}
function face(c,e,look,t,k,skin,still,seed){const E=EMO[e]||EMO.neutral,o=look*11,sq=1-Math.abs(look)*.12,cyc=(t+seed*1.7)%3.4,bl=!still&&cyc<.14?1:0,lid=Math.max(E.lid,bl*.98),es=E.eye||1;
  for(const s of[-1,1]){const x=o+s*12.5*sq;c.save();c.translate(x,1);
    if(bl){c.beginPath();c.moveTo(-6,2);c.quadraticCurveTo(0,6,6,2);c.lineWidth=3.2;c.lineCap='round';c.strokeStyle=INK;c.stroke()}
    else{c.beginPath();c.rect(-11,-13+26*lid*es*.8,22,40);c.save();c.clip();c.beginPath();c.ellipse(0,0,6.6*es,10*es,0,0,TAU);c.fillStyle=INK;c.fill();c.fillStyle='#fff';c.beginPath();c.arc(2+look,-4,2.7*es,0,TAU);c.arc(-2.2,3.6,1.3,0,TAU);c.fill();c.restore();
      if(lid>.12){const y=-13+26*lid*es*.8;c.beginPath();c.moveTo(-8.5,y);c.lineTo(8.5,y);c.lineWidth=3.2;c.lineCap='round';c.strokeStyle=INK;c.stroke()}}
    c.save();c.translate(0,-16+E.brow[0]+(lid>.3?2:0));c.rotate(s*-E.brow[1]*-1*(-1));c.beginPath();c.moveTo(-7.5,1);c.quadraticCurveTo(0,-3,7.5,1);c.lineWidth=k==='old'?5.5:3.8;c.lineCap='round';c.strokeStyle=k==='old'?'#cfd3dd':INK;c.stroke();c.restore();
    c.fillStyle='rgba(240,90,90,.24)';c.beginPath();c.ellipse(s*8,14,6,3.6,0,0,TAU);c.fill();c.restore()}
  if(k==='old'){c.strokeStyle='#5a4632';c.lineWidth=2.6;for(const s of[-1,1]){c.beginPath();c.arc(o+s*12.5*sq,1,11.5,0,TAU);c.stroke()}c.beginPath();c.moveTo(o-2,0);c.lineTo(o+2,0);c.stroke();
    paint(c,c=>{c.moveTo(o,12);c.bezierCurveTo(o-12,10,o-20,16,o-21,22);c.bezierCurveTo(o-12,24,o-4,22,o,18);c.bezierCurveTo(o+4,22,o+12,24,o+21,22);c.bezierCurveTo(o+20,16,o+12,10,o,12);c.closePath()},'#e9ecf2')}
  c.save();c.translate(o,k==='old'?24:20);c.lineWidth=3.4;c.lineCap='round';c.strokeStyle=INK;c.beginPath();
  switch(E.mouth){case'smile':c.moveTo(-9,-3);c.quadraticCurveTo(0,11,9,-3);c.closePath();c.fillStyle='#7d2440';c.fill();c.stroke();break;case'o':c.ellipse(0,2,4.6,6.4,0,0,TAU);c.fillStyle='#7d2440';c.fill();c.stroke();break;
   case'sad':c.moveTo(-7,3);c.quadraticCurveTo(0,-4,7,3);c.stroke();break;case'firm':c.moveTo(-7,1);c.lineTo(7,-1);c.stroke();break;case'smirk':c.moveTo(-7,0);c.quadraticCurveTo(3,6,10,-4);c.stroke();break;
   case'wavy':c.moveTo(-8,1);c.quadraticCurveTo(-4,-4,0,1);c.quadraticCurveTo(4,5,8,0);c.stroke();break;default:c.moveTo(-5,0);c.lineTo(5,0);c.stroke()}c.restore()}
function watch(c,[x,y],s=1){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(16,-26,22,-6);c.lineWidth=2.6;c.strokeStyle='#a9781c';c.stroke();paint(c,c=>c.rect(-3,-17,6,6),'#e0a92e');paint(c,c=>c.arc(0,0,13,0,TAU),'#f3bd3c');c.beginPath();c.arc(0,0,8.8,0,TAU);c.fillStyle='#fffbe8';c.fill();c.beginPath();c.moveTo(0,-6);c.lineTo(0,0);c.lineTo(4,2);c.lineWidth=2;c.strokeStyle=INK;c.stroke();c.restore()}
export function drawCharacter(c,L,a,t,seed=0){
  const st=a.still,tt=st?0:t,look=a.look||0,dir=look<0?-1:1,br=st?0:Math.sin(t*2.4+seed)*1.1;let lean=0,bob=0;
  let fl=[-13,-4],fr=[13,-4],hl=[-31,-55],hr=[31,-55],bL=-1,bR=1,al=0,ar=0,ol=0,or=0;const sh=-103;
  const kid=L.scale<.8;
  switch(a.pose){
   case'hold':hl=[-6,-72+br];hr=[12,-74+br];bL=-1;bR=1;break;
   case'press':hl=[-8,-78];hr=[13,-80+(st?0:Math.max(0,Math.sin(t*3)*0))];break;
   case'reach':{const q=dir;lean=q*.1;if(q>0){hr=[62,-112+br];ar=1.3;or=1;hl=[-30,-62]}else{hl=[-62,-112+br];al=-1.3;ol=1;hr=[30,-62]}fl[0]-=5;fr[0]+=5;break}
   case'shock':hl=[-43,-128+br*2];hr=[43,-128-br*2];ol=or=1;al=-.35;ar=.35;bL=-1;bR=1;break;
   case'wave':{const w=Math.sin(tt*7)*.3;hr=[48+w*14,-140];or=1;ar=.2+w;break}
   case'run':case'walk':{const r=a.pose==='run',f=tt*(r?11:5.2),A=r?26:15;lean=dir*(r?.17:.03);const s=Math.sin(f),k=Math.cos(f);
     fl=[-3+s*A,-4-Math.max(0,k)*(r?22:9)];fr=[3-s*A,-4-Math.max(0,-k)*(r?22:9)];bob=-Math.abs(k)*(r?6:2.5);
     if(r){hr=[dir*50,-78+s*2];hl=[dir*46,-66-s*2];ol=or=1;al=ar=dir*1.4;if(dir<0)bR=-1,bL=-1;else bL=bR=1}else{hl=[-24-s*12,-58];hr=[24+s*12,-58]}break}
   default:hl[1]+=br;hr[1]+=br}
  c.save();c.translate(0,bob);
  const leg=(hx,f)=>{const hip=[hx,-58];limb(c,hip,elbow(hip,[f[0],f[1]-5],-dir*.55,29),[f[0],f[1]-5],16,L.legs);
    paint(c,c=>{const d=a.pose==='run'||a.pose==='walk'?dir:hx<0?-1:1;c.ellipse(f[0]+d*4,f[1]-2,12.5,6.5,0,0,TAU)},L.shoe);c.beginPath();c.moveTo(f[0]-6,f[1]+2);c.lineTo(f[0]+13*(hx<0?-.4:1),f[1]+2);c.lineWidth=2.6;c.strokeStyle='rgba(255,255,255,.75)';c.stroke()};
  leg(-9,fl);leg(9,fr);
  c.translate(0,-56);c.rotate(lean);c.translate(0,56);
  const arm=(s,h,b,o,ang)=>{const S=[s*20,sh+7];limb(c,S,elbow(S,h,b*s*(s<0?1:1)*(s<0?-1:1)*.7*s,30),h,14,shade(L.top,-.06));hand(c,h,L.skin,ang,o)};
  const front=a.pose==='hold'||a.pose==='press';
  if(!front){arm(-1,hl,1,ol,al);if(a.pose!=='reach')arm(1,hr,1,or,ar)}
  // torso
  const g=c.createLinearGradient(-26,0,28,0);g.addColorStop(0,shade(L.top,.1));g.addColorStop(.6,L.top);g.addColorStop(1,shade(L.top,-.2));
  paint(c,c=>{c.moveTo(-20,sh);c.quadraticCurveTo(0,sh-9,20,sh);c.quadraticCurveTo(27,sh+6,26,-56);c.quadraticCurveTo(0,-47,-26,-56);c.quadraticCurveTo(-27,sh+6,-20,sh);c.closePath()},g);
  if(kid)paint(c,c=>{c.moveTo(-25,-64);c.lineTo(25,-64);c.lineTo(36,-38);c.quadraticCurveTo(0,-29,-36,-38);c.closePath()},L.top);
  else{c.beginPath();c.moveTo(-26,-60);c.quadraticCurveTo(0,-51,26,-60);c.lineWidth=5;c.strokeStyle=shade(L.top,-.28);c.stroke()}
  if(L.hair==='tuft'){ // scarf
    paint(c,c=>c.roundRect(9,sh+3,11,27,5),L.trim);paint(c,c=>c.roundRect(-20,sh-7,40,14,7),L.trim)}
  else if(L.hair==='old'){paint(c,c=>{c.moveTo(-10,sh-3);c.lineTo(10,sh-3);c.lineTo(0,sh+22);c.closePath()},'#fff');paint(c,c=>{c.moveTo(-9,sh-2);c.lineTo(9,sh+8);c.lineTo(9,sh-2);c.lineTo(-9,sh+8);c.closePath()},'#b23b3b');for(const y of[-72,-62]){c.beginPath();c.arc(0,y,2.2,0,TAU);c.fillStyle=L.trim;c.fill()}}
  else if(L.hair==='bun'){paint(c,c=>c.roundRect(-16,-88,32,40,7),L.trim)}
  else paint(c,c=>c.ellipse(0,sh+2,15,6,0,0,TAU),L.trim);
  if(front){arm(-1,hl,1,0,0);arm(1,hr,1,0,0);if(a.prop==='watch')watch(c,[3,-83+br*.6],1.15);hand(c,[-7,-72+br],L.skin,0);if(a.pose==='press')hand(c,[14,-94],L.skin,-.4)}
  if(a.pose==='reach'){if(dir>0)arm(1,hr,1,or,ar);else arm(-1,hl,1,ol,al)}
  // head
  c.translate(look*3,sh-37+br*.5);c.rotate((st?0:Math.sin(t*1.3+seed)*.025)+look*.03-lean*.5);const hs=kid?1.32:1.12;c.scale(hs,hs);if(kid)c.translate(0,-6);
  hair(c,L.hair,L.hairCol,look,true);
  const hg=c.createRadialGradient(-10,-12,8,0,0,42);hg.addColorStop(0,shade(L.skin,.25));hg.addColorStop(.65,L.skin);hg.addColorStop(1,shade(L.skin,-.13));
  for(const s of[-1,1])if(L.hair!=='pigtails'&&L.hair!=='bun')paint(c,c=>c.ellipse(s*33-look*4,3,6,8,0,0,TAU),L.skin);
  paint(c,c=>c.ellipse(0,0,34,35,0,0,TAU),hg);
  face(c,a.emotion,look,t,L.hair,L.skin,st,seed);hair(c,L.hair,L.hairCol,look,false);c.restore()}
