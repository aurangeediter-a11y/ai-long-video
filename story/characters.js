// Inked cartoon people with natural proportions, drawn in code. Units: feet at y=0, about 185 tall, up is negative (canvas).
const INK='#17131f',TAU=Math.PI*2,SH=-131,HIP=-86,HY=-159,SHADOW='rgba(38,16,62,.25)',THIN=.9;
const rgb=h=>h[0]==='#'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):h.match(/\d+/g).slice(0,3).map(Number);
const shade=(h,k)=>`rgb(${rgb(h).map(v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)))).join()})`;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
let O=1.65;
function paint(c,path,fill){c.beginPath();path(c);c.fillStyle=fill;c.fill();c.lineWidth=O;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}
const line=(c,path,w=THIN,col=INK)=>{c.beginPath();path(c);c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.stroke()};
// paints a shape, then whatever `inside` draws is kept within it, then the outline goes on top
function form(c,path,fill,inside,w=O){c.beginPath();path(c);c.fillStyle=fill;c.fill();if(inside){c.save();c.clip();inside(c);c.restore()}c.beginPath();path(c);c.lineWidth=w;c.strokeStyle=INK;c.lineJoin='round';c.stroke()}
const patch=(c,path,col=SHADOW)=>{c.beginPath();path(c);c.fillStyle=col;c.fill()};
// a tapered piece with round ends
function tap(c,p,q,r,s){const a=Math.atan2(q[1]-p[1],q[0]-p[0]);c.moveTo(p[0]+Math.cos(a+Math.PI/2)*r,p[1]+Math.sin(a+Math.PI/2)*r);c.arc(p[0],p[1],r,a+Math.PI/2,a-Math.PI/2);c.arc(q[0],q[1],s,a-Math.PI/2,a+Math.PI/2);c.closePath()}
const inked=(c,T,w=O)=>{c.beginPath();for(const t of T)tap(c,...t);c.lineWidth=w*2;c.lineJoin='round';c.strokeStyle=INK;c.stroke()},flat=(c,T,col)=>{for(const t of T){c.beginPath();tap(c,...t);c.fillStyle=col;c.fill()}},
 dark=T=>T.map(([p,q,r,s])=>[[p[0]+r*.44,p[1]+r*.12],[q[0]+s*.44,q[1]+s*.12],r*.54,s*.54]);
function limb(c,T,col){inked(c,T,O*.95);flat(c,T,col);flat(c,dark(T),shade(col,-.2))}
// a cuff: a short band with straight ends
function band(c,[p,q,r],col){const a=Math.atan2(q[1]-p[1],q[0]-p[0]);c.save();c.translate(p[0],p[1]);c.rotate(a);const L=Math.hypot(q[0]-p[0],q[1]-p[1]);form(c,c=>c.roundRect(-1.6,-r*1.12,L+2.6,r*2.24,1.3),col,c=>patch(c,c=>Math.cos(a)>-.2?c.rect(-3,r*.2,L+8,r*2):c.rect(-3,-r*2,L+8,r*1.8)),O*.9);c.restore()}
function elbow(a,d,bend,len){const mx=(a[0]+d[0])/2,my=(a[1]+d[1])/2,dx=d[0]-a[0],dy=d[1]-a[1],L=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,len*len-L*L/4))*bend;return[mx-dy/L*h,my+dx/L*h]}
// hands: the wrist is at 0,0 and the fingers point up. kind: 0 loose, 1 open, 2 pointing, 3 flat, 4 gripping. side: where the thumb is
function hand(c,[x,y],col,ang=0,kind=0,side=1,size=1){c.save();c.translate(x,y);c.rotate(ang);c.scale(size*side,size);const F=(a,x0,y0,l,r=2)=>[[x0,y0],[x0+Math.sin(a)*l,y0-Math.cos(a)*l],r,r*.86];let T,L=[];const palm=[[0,-1],[0,-7.2],3.9,4.9];
  if(kind===1)T=[palm,F(-.34,-3.4,-9,8.6),F(-.1,-1.2,-10,10.4),F(.12,1.2,-10,9.8),F(.36,3.3,-9,7.6,1.8),F(-1.02,-3.2,-4.5,8,2.2)];
  else if(kind===2)T=[palm,F(-.06,-2.9,-10,11,2.05),F(.1,.2,-10,2.4,2.3),F(.2,2.8,-9.4,2,2.2),F(-.62,-3.6,-5,6,2.1)],L=[[.9,-12.6,.6,-8.4],[-1.5,-11,-1.2,-7.4]];
  else if(kind===3)T=[palm,F(-.08,-2.6,-9,9),F(0,-.4,-10,9.6),F(.08,1.9,-9.6,8.4),F(.12,3.4,-9,6.2,1.8),F(-.5,-3.6,-4,6.6,2.1)],L=[[-1.5,-17,-1.4,-10],[.8,-18,.8,-10]];
  else if(kind===4)T=[[[0,-1],[0,-6.4],3.9,5.6],F(-1.5,2.2,-3.4,6,2.1),F(-1.5,2.6,-6.6,6.6,2.1),F(-1.5,2.4,-9.8,6,2)],L=[[-3.6,-5,2.4,-5.2],[-3.8,-8.3,2.4,-8.4]];
  else T=[palm,F(-.1,-2.6,-8.6,6.4,2.3),F(.02,-.2,-9.4,6.6,2.3),F(.12,2.2,-8.8,5.6,2.2),F(-.42,-3.8,-3.6,6.8,2.1)],L=[[-1.3,-15,-1.1,-9.6],[1.1,-15.4,1,-10]];
  inked(c,T,O*.82);flat(c,T,col);patch(c,c=>c.ellipse(side*2.6,-5,2.6,5,0,0,TAU),shade(col,-.14));for(const[a,b,d,e]of L)line(c,c=>{c.moveTo(a,b);c.lineTo(d,e)},.85);c.restore()}
export const EMO={
 angry:{brow:[4,.5],lid:.2,mouth:'grit'},scared:{brow:[-6,-.4],lid:0,mouth:'wavy',eye:1.2},tired:{brow:[1,-.2],lid:.48,mouth:'flat'},cry:{brow:[-1,-.45],lid:.3,mouth:'sad',tear:1},laugh:{brow:[-5,-.1],lid:.92,mouth:'smile'},
 asleep:{brow:[1,-.1],lid:1,mouth:'flat'},neutral:{brow:[0,0],lid:.08,mouth:'flat'},happy:{brow:[-3,-.12],lid:0,mouth:'smile'},sad:{brow:[-1,-.38],lid:.28,mouth:'sad'},
 shock:{brow:[-8,-.15],lid:0,mouth:'o',eye:1.15},determined:{brow:[3,.34],lid:.16,mouth:'firm'},smirk:{brow:[0,.12],lid:.34,mouth:'smirk'},worried:{brow:[-3,-.3],lid:0,mouth:'wavy'}};
/* ---------- head ---------- units: chin at 22, top of the skull at -24, half width 17. l: -1 looks left .. 1 looks right */
const JAW={m:[12.6,15,8],f:[10.8,14,4.6],w:[14.6,14.5,10],k:[12.4,14,6.5],o:[11.8,15.5,6.4]};
// the two sides of a turned head; near side = the one we see more of
const sideOf=(l,s)=>{const m=Math.max(0,-s*l),f=Math.max(0,s*l);return{s,m,f,E:s*(17.2+2.6*m-.4*f),ear:s*(16.8-9.4*m-1.5*f)}};
function skull(l,J,open=0){const A=sideOf(l,-1),B=sideOf(l,1),k=l*2.6,[w,d,ch]=J,x=l*6.2;return c=>{c.moveTo(A.E,-3);c.bezierCurveTo(A.E,-17,-11-k,-24,-k,-24);c.bezierCurveTo(11-k,-24,B.E,-17,B.E,-3);c.bezierCurveTo(B.E,5,w+x*.8+1.2,10,w+x*.8,d+open*.4);c.quadraticCurveTo(ch+x+1.4,21.5+open,x+ch*.35,22.4+open);c.lineTo(x-ch*.35,22.4+open);c.quadraticCurveTo(-ch+x-1.4,21.5+open,-w+x*.8,d+open*.4);c.bezierCurveTo(-w+x*.8-1.2,10,A.E,5,A.E,-3);c.closePath()}}
function ear(c,S,skin,big=1){c.save();c.translate(S.ear,2.6);c.scale(S.s*big,big);form(c,c=>{c.moveTo(-1.6,-4.6);c.bezierCurveTo(1,-8.4,6.4,-6.6,5.6,-1.4);c.bezierCurveTo(5.2,2,3,6.4,.2,5.8);c.quadraticCurveTo(-1.4,5.4,-1.8,3.4)},skin,null,O*.8);line(c,c=>{c.moveTo(.6,-3.6);c.quadraticCurveTo(3.8,-4.6,3.4,-1);c.quadraticCurveTo(2.8,.6,1.2,1.4)},.9,shade(skin,-.42));c.restore()}
// a head of hair seen from the front or turned: around the skull, down to the ears, and back along the hairline
function mop(l,vol,fringe,low=2){const A=sideOf(l,-1),B=sideOf(l,1),k=l*2.6;return c=>{c.moveTo(A.E*1.07,low+8*A.m);c.bezierCurveTo(A.E*1.16,-18,-13-k,-25-vol,-k,-25-vol);c.bezierCurveTo(13-k,-25-vol,B.E*1.16,-18,B.E*1.07,low+8*B.m);
  for(const S of[B,A]){const n=[[S.ear-S.s*2.2,2.5],[S.ear-S.s*3.6,-3],[S.ear-S.s*2.6,-9.5]],back=S.m>.12?[[S.E*.96,9+4*S.m],[S.ear+S.s*4.4,10+3*S.m],[S.ear+S.s*3.4,1]]:[];if(S===B){back.forEach(p=>c.lineTo(...p));n.forEach(p=>c.lineTo(...p));fringe(c,l*5.5)}else{n.reverse().forEach(p=>c.lineTo(...p));back.reverse().forEach(p=>c.lineTo(...p))}}c.closePath()}}
const FR={
 tuft:(c,o)=>{c.lineTo(13+o*.4,-14);c.quadraticCurveTo(9+o,-10,5+o,-15.5);c.quadraticCurveTo(1+o,-9.5,-4+o,-15);c.quadraticCurveTo(-8+o,-9,-13+o*.5,-12.5)},
 short:(c,o)=>{c.quadraticCurveTo(13+o*.3,-15,8+o,-17);c.quadraticCurveTo(-4+o,-16.5,-9+o,-12);c.quadraticCurveTo(-12+o*.5,-12,-14+o*.3,-10)},
 bun:(c,o)=>{c.quadraticCurveTo(12+o*.6,-13,4+o,-18.5);c.quadraticCurveTo(-3+o,-11,-14+o*.3,-8)},
 long:(c,o)=>{c.quadraticCurveTo(14+o*.4,-12,-3+o,-19);c.quadraticCurveTo(-8+o,-12,-14.5+o*.3,-6)},
 pigtails:(c,o)=>{c.quadraticCurveTo(11+o*.7,-9,2+o,-10);c.quadraticCurveTo(-8+o,-9,-14+o*.3,-10)},
 granny:(c,o)=>{c.quadraticCurveTo(12+o*.6,-15,1+o,-18);c.quadraticCurveTo(-10+o,-15,-14+o*.3,-9)}};
const strands=(c,l,col,bare)=>{const k=l*2.6;if(!bare)for(const x of[-9,-2,6])line(c,c=>{c.moveTo(x*.35-k+l*3,-30);c.quadraticCurveTo(x-k*.4,-24,x*1.25+l*5,-13)},1,shade(col,-.32));line(c,c=>{c.moveTo(-14-k,-15);c.quadraticCurveTo(-10-k,-24,-3-k,-26.5)},2.6,shade(col,.24));patch(c,c=>{c.moveTo(8-k,-40);c.quadraticCurveTo(12,-20,10+l*4,20);c.lineTo(40,20);c.lineTo(40,-40);c.closePath()})};
// round curls joined into one shape
function curls(c,P,r,col){const T=P.map(([x,y,q=1])=>[[x,y],[x+.01,y],r*q,r*q]);inked(c,T);flat(c,T,col);flat(c,T.map(([p,,q])=>[[p[0]+q*.3,p[1]+q*.3],[p[0]+q*.31,p[1]+q*.3],q*.62,q*.62]),shade(col,-.18));for(const[x,y]of P)line(c,c=>c.arc(x-r*.1,y,r*.55,-2.7,-1),.9,shade(col,.22))}
function hairBack(c,k,col,l){const x=-l*3.4;
  if(k==='bun'){form(c,c=>c.arc(-l*13,-25,9.4,0,TAU),col,c=>{patch(c,c=>c.arc(4-l*13,-21,9,0,TAU));line(c,c=>c.arc(-l*13,-25,5,2.4,5),1,shade(col,-.32))});form(c,c=>c.ellipse(x,-3,18.6,20,0,0,TAU),col)}
  else if(k==='granny'){form(c,c=>c.arc(-l*8,-29,8,0,TAU),col,c=>{patch(c,c=>c.arc(4-l*8,-25,8,0,TAU));line(c,c=>c.arc(-l*8,-29,4.2,2.4,5),1,shade(col,-.32))});form(c,c=>c.ellipse(x,-2,19.4,20,0,0,TAU),col)}
  else if(k==='pigtails'){for(const s of[-1,1])form(c,c=>{const q=x+s*20;c.moveTo(q-s*3,-10);c.bezierCurveTo(q+s*13,-14,q+s*15,8,q+s*8,24);c.quadraticCurveTo(q+s*3,18,q,22);c.bezierCurveTo(q-s*3,10,q+s*1,0,q-s*3,-10);c.closePath()},col,c=>{patch(c,c=>c.rect(x+s*20+4,-20,20,50));line(c,c=>{c.moveTo(x+s*22,-6);c.quadraticCurveTo(x+s*30,4,x+s*26,18)},1,shade(col,-.32))});for(const s of[-1,1])paint(c,c=>c.arc(x+s*19.4,-9,3,0,TAU),'#e8b53a')}
  else if(k==='long'){form(c,c=>{c.moveTo(x-19,-8);c.bezierCurveTo(x-24,10,x-23,26,x-20,38);c.quadraticCurveTo(x-14,41,x-9,37);c.quadraticCurveTo(x,41,x+9,37);c.quadraticCurveTo(x+15,42,x+20,37);c.bezierCurveTo(x+23,26,x+24,10,x+19,-8);c.closePath()},col,c=>{patch(c,c=>c.rect(-13,8,30,16),'rgba(38,16,62,.34)');for(const q of[-18,-13,13,18])line(c,c=>{c.moveTo(x+q,0);c.quadraticCurveTo(x+q*1.12,18,x+q*.96,38)},1,shade(col,-.32))})}
  else if(k==='curly')curls(c,[...Array(9)].map((_,i)=>{const a=Math.PI*(-1.12+i*1.24/8);return[x+Math.cos(a)*18,-5+Math.sin(a)*19]}),8,col);
  else if(k==='old')for(const s of[-1,1])curls(c,[[x+s*17,2],[x+s*18,8,.8]],5.4,col);
  else if(k==='bald'){}
  else form(c,c=>c.ellipse(x,-3,18.4,19.6,0,0,TAU),col)}
function hairFront(c,k,col,l){const o=l*5.5,kk=l*2.6;
  if(FR[k]){const p=mop(l,{tuft:6,short:5,bun:4.5,long:6,pigtails:4.5,granny:6}[k],FR[k],k==='long'?8:2);
    form(c,p,col,c=>strands(c,l,col,k==='tuft'));
    // loose locks swept to one side
    if(k==='tuft'){form(c,c=>{const x=-kk;c.moveTo(x-17,-15);c.quadraticCurveTo(x-19,-25,x-13+o*.2,-30);c.quadraticCurveTo(x-9,-37,x+1+o*.4,-36.5);c.quadraticCurveTo(x-1+o*.4,-34.5,x+1+o*.4,-33.6);c.quadraticCurveTo(x+8+o*.4,-37.5,x+16+o*.3,-32.5);c.quadraticCurveTo(x+11,-31.5,x+12.4,-29.5);c.quadraticCurveTo(x+19,-27,x+18.4,-17);c.quadraticCurveTo(x+13,-24,x+5+o*.5,-23);c.quadraticCurveTo(x+1+o*.6,-17,x-5+o*.6,-14.5);c.quadraticCurveTo(x-3+o*.5,-19,x-5+o*.4,-21);c.quadraticCurveTo(x-10+o*.4,-15,x-14+o*.4,-14);c.quadraticCurveTo(x-12.4,-18,x-13.4,-20);c.quadraticCurveTo(x-16,-19,x-17,-15);c.closePath()},col,c=>{strands(c,l,col,1);line(c,c=>{c.moveTo(-10-kk,-22);c.quadraticCurveTo(-4+o*.4-kk,-31,6+o*.4-kk,-31);c.moveTo(-4-kk,-22);c.quadraticCurveTo(2-kk,-28,10-kk,-27)},1,shade(col,-.34))},O*.85)}
    if(k==='long')for(const S of[sideOf(l,-1),sideOf(l,1)])if(S.f<.45)form(c,c=>{const e=S.E*1.03,i=S.ear-S.s*(1.5+S.m*0);c.moveTo(i,-9);c.quadraticCurveTo(i-S.s*1.5,8,i+S.s*.5,25);c.quadraticCurveTo(e-S.s*1,31,e+S.s*3.5,34);c.bezierCurveTo(e+S.s*5,18,e+S.s*3,4,e+S.s*1,-10);c.closePath()},col,c=>{line(c,c=>{c.moveTo((i=>i)(S.ear+S.s*1.5),-6);c.quadraticCurveTo(S.ear+S.s*2,12,S.ear+S.s*4,28)},1,shade(col,-.32));if(S.s>0)patch(c,c=>c.rect(S.ear+1,-20,30,70))},O*.8);return}
  if(k==='curly'){curls(c,[[-15,-14],[-9,-22,1.1],[0,-25,1.15],[9,-22,1.1],[15,-14],[-5,-16.5,.85],[5,-17,.85]].map(([x,y,q])=>[x-kk*(y<-18?1:.2)+o*(y>-18?.5:.1),y,q]),7,col);return}
  if(k==='cap'){form(c,mop(l,1,FR.short,3),L_hairUnder(col));form(c,c=>{c.moveTo(-18.6-kk,-9);c.bezierCurveTo(-20-kk,-32,20-kk,-32,18.6-kk,-9);c.quadraticCurveTo(o,-15,-18.6-kk,-9);c.closePath()},col,c=>{patch(c,c=>{c.moveTo(7-kk,-40);c.quadraticCurveTo(12,-20,9,0);c.lineTo(40,0);c.lineTo(40,-40);c.closePath()});line(c,c=>{c.moveTo(-kk,-27);c.quadraticCurveTo(o*.8,-20,o,-12)},1)});form(c,c=>{c.moveTo(-14+l*9,-12);c.quadraticCurveTo(l*14,-17,14+l*9,-12);c.quadraticCurveTo(15+l*15,-6.5,l*17,-6.8);c.quadraticCurveTo(-15+l*15,-6.5,-14+l*9,-12);c.closePath()},shade(col,-.3));return}
  if(k==='old'){const h='#7a4a38';form(c,c=>{c.moveTo(-19-kk,-8);c.bezierCurveTo(-25-kk,-22,-13-kk,-31,-kk,-30.5);c.bezierCurveTo(14-kk,-31,25-kk,-22,19-kk,-8);c.quadraticCurveTo(o,-15,-19-kk,-8);c.closePath()},h,c=>{patch(c,c=>{c.moveTo(6-kk,-40);c.quadraticCurveTo(13,-20,9,0);c.lineTo(40,0);c.lineTo(40,-40);c.closePath()});for(const x of[-8,8])line(c,c=>{c.moveTo(-kk,-30);c.quadraticCurveTo(x-kk*.5,-24,x*1.3+o*.5,-11)},.9,shade(h,-.35))});form(c,c=>{c.moveTo(-17+l*6,-11);c.quadraticCurveTo(l*12,-17,17+l*6,-11);c.quadraticCurveTo(l*17,-6.4,-17+l*6,-11);c.closePath()},shade(h,-.22));c.beginPath();return}
}
const L_hairUnder=col=>shade(col,-.35);
// the back of the head
function nape(c,k,col,skin){for(const s of[-1,1])if(!['long','curly'].includes(k))ear(c,{s,ear:s*17.4},skin);
  if(k==='bald')return line(c,c=>{c.moveTo(-6,17);c.quadraticCurveTo(0,19,6,17)},1,shade(skin,-.35));
  if(k==='curly'){curls(c,[...Array(13)].map((_,i)=>[Math.cos(i*TAU/13)*15,-5+Math.sin(i*TAU/13)*16]),8,col);patch(c,c=>c.ellipse(0,-5,17,18,0,0,TAU),col);return curls(c,[[-7,-12],[6,-13],[-1,-3],[9,-1],[-10,1],[1,8]],6,col)}
  if(k==='old'){curls(c,[[-15,4],[-8,10],[0,11],[8,10],[15,4]],6,col);return form(c,c=>{c.moveTo(-20,-4);c.bezierCurveTo(-24,-34,24,-34,20,-4);c.quadraticCurveTo(0,4,-20,-4);c.closePath()},'#7a4a38',c=>patch(c,c=>c.rect(7,-40,30,60)))}
  if(k==='pigtails')hairBack(c,k,col,0);const low=k==='long'?39:k==='cap'?10:15,top=k==='cap'?-29:-31;form(c,c=>{c.moveTo(-18.8,-4);c.bezierCurveTo(-21,top-4,21,top-4,18.8,-4);c.bezierCurveTo(k==='long'?24:19,low*.6,12,low,7,low);c.quadraticCurveTo(3,low+3,0,low-1);c.quadraticCurveTo(-3,low+3,-7,low);c.bezierCurveTo(-12,low,k==='long'?-24:-19,low*.6,-18.8,-4);c.closePath()},col,c=>{patch(c,c=>c.rect(7,-50,40,120));for(const x of[-9,-3,4,10])line(c,c=>{c.moveTo(x*.3,-28);c.quadraticCurveTo(x*1.3,-8,x,low-3)},1,shade(col,-.32))});
  if(k==='bun'||k==='granny')form(c,c=>c.arc(0,k==='bun'?-16:-27,9.5,0,TAU),col,c=>{patch(c,c=>c.arc(4,-12,9.5,0,TAU));line(c,c=>c.arc(0,-16,5,2.4,5),1,shade(col,-.32))})}
function tears(c,E,o,t){if(E.tear)for(const s of[-1,1]){const y=12+((t*22+s*9+30)%26);paint(c,c=>c.ellipse(o+s*13,y,3.2,5,0,0,TAU),'#8fd4ff')}}
// mo: o = opening 0..1, w = width -1 (round) .. 1 (wide), te = teeth, to = tongue
function talkMouth(c,mo,e){const h=Math.max(.6,mo.o*14.5),w=(11.5+mo.w*4.2)*(e==='laugh'||e==='happy'?1.12:1),cv=e==='sad'||e==='cry'||e==='worried'||e==='scared'?2.4:e==='angry'||e==='determined'?1:-2.8;
  const p=c=>{c.moveTo(-w,cv*.7);c.bezierCurveTo(-w*.55,-h*.42-Math.max(0,cv)*.6,-w*.2,-h*.36-Math.max(0,cv)*.5,0,-h*.3);c.bezierCurveTo(w*.2,-h*.36-Math.max(0,cv)*.5,w*.55,-h*.42-Math.max(0,cv)*.6,w,cv*.7);c.bezierCurveTo(w*.72,h*1.05-cv*.4,-w*.72,h*1.05-cv*.4,-w,cv*.7);c.closePath()};
  c.beginPath();p(c);c.fillStyle='#5b1a2c';c.fill();c.save();c.clip();if(mo.to>.05)patch(c,c=>c.ellipse(0,h*.95-mo.to*h*.35,w*.6,h*.5,0,0,TAU),'#d9606a');if(mo.te>.05&&h>1.6)patch(c,c=>c.rect(-w,-h*.6-3,w*2,3.4+h*.28+mo.te*Math.min(3.8,h*.42)),'#fbf8f0');c.restore();line(c,p,2.7);if(h<8)line(c,c=>{c.moveTo(-w*.35,h*.8+5);c.quadraticCurveTo(0,h*.8+6.6,w*.35,h*.8+5)},1.5,'rgba(60,20,30,.45)')}
function mouthOf(c,E,e,mo){if(mo&&mo.v>.02)talkMouth(c,mo,e);else{const q=p=>line(c,p,2.9),fill=()=>{c.fillStyle='#5b1a2c';c.fill()};
   switch(E.mouth){case'smile':form(c,c=>{c.moveTo(-12,-3);c.quadraticCurveTo(0,1,12,-3);c.quadraticCurveTo(7,11,0,11);c.quadraticCurveTo(-7,11,-12,-3);c.closePath()},'#5b1a2c',c=>patch(c,c=>c.rect(-14,-6,28,8.4),'#fbf8f0'),2.6);break;case'o':c.beginPath();c.ellipse(0,2,5.4,8,0,0,TAU);fill();c.lineWidth=2.8;c.strokeStyle=INK;c.stroke();break;
    case'sad':q(c=>{c.moveTo(-9,4);c.quadraticCurveTo(0,-4,9,4)});break;case'firm':q(c=>{c.moveTo(-9,1);c.quadraticCurveTo(0,-1,9,0)});break;case'smirk':q(c=>{c.moveTo(-8,1);c.quadraticCurveTo(4,5,12,-5)});break;
    case'grit':form(c,c=>c.roundRect(-11,-4,22,9,3),'#fbf8f0',null,2.6);line(c,c=>{for(const x of[-5.5,0,5.5]){c.moveTo(x,-4);c.lineTo(x,5)}c.moveTo(-11,.5);c.lineTo(11,.5)},1.2);break;
    case'wavy':q(c=>{c.moveTo(-9,2);c.quadraticCurveTo(-4.5,-4,0,1);c.quadraticCurveTo(4.5,5,9,0)});break;default:q(c=>{c.moveTo(-8,0);c.quadraticCurveTo(0,1.2,8,-.4)})}line(c,c=>{c.moveTo(-4,10);c.quadraticCurveTo(0,11.4,4,10)},1.5,'rgba(60,20,30,.4)')}}
function face(c,L,e,l,t,st,seed,mo,gx,ac){const E=EMO[e]||EMO.neutral,sk=L.skin,o=l*8.4,F=L.body==='f',old=L.hair==='old'||L.hair==='granny'||L.old,kid=L.scale<.8,big=(L.eye||(kid?1.18:1)),bt=t+seed*1.7+Math.sin(t*.31+seed)*.6,cyc=((bt%3.1)+3.1)%3.1,bl=!st&&(cyc<.13||ac.blink),lid=Math.max(E.lid,bl?.98:0),es=(E.eye||1)*big,lineC=shade(sk,-.42),drop=mo?mo.o*2.2:0;
  // cheeks, age lines
  if(kid||F)for(const s of[-1,1])if(s*l<.35)patch(c,c=>c.ellipse(o*.9+s*10.5,9,3.6,2,0,0,TAU),'rgba(226,84,84,.2)');
  if(old||L.body==='w')for(const s of[-1,1])if(s*l<.6)line(c,c=>{c.moveTo(o+s*6.2,8.4);c.quadraticCurveTo(o+s*9.4,11,o+s*8.8,14.4)},.95,lineC);
  if(old){for(const s of[-1,1])line(c,c=>{c.moveTo(o+s*4.4,5.6);c.quadraticCurveTo(o+s*8,7.4,o+s*11,5)},.85,lineC);if(L.hair==='granny'||L.hair==='bald')line(c,c=>{c.moveTo(o-5,-14.6);c.quadraticCurveTo(o,-15.6,o+5,-14.4)},.85,lineC)}
  // beard and moustache sit under the mouth
  if(L.beard){const J=JAW[L.body]||JAW.m,p=skull(l,[J[0]+.9,J[1]+.4,J[2]+1.4],drop+1.6);c.save();c.beginPath();c.rect(-40,-1,80,60);c.clip();form(c,c=>{p(c);c.moveTo(o-11.5,2);c.quadraticCurveTo(o-10,9.4,o-4,9.3);c.quadraticCurveTo(o,8.6,o+4,9.3);c.quadraticCurveTo(o+10,9.4,o+11.5,2);c.lineTo(o+11.5,-30);c.lineTo(o-11.5,-30);c.closePath()},'rgba(0,0,0,0)',null,0.01);c.beginPath();p(c);c.moveTo(o-11.5,2);c.quadraticCurveTo(o-10,9.6,o-4,9.4);c.quadraticCurveTo(o,8.6,o+4,9.4);c.quadraticCurveTo(o+10,9.6,o+11.5,2);c.lineTo(o+13,-40);c.lineTo(o-13,-40);c.closePath();c.fillStyle=L.beardCol||L.hairCol;c.fill('evenodd');c.lineWidth=O*.75;c.strokeStyle=INK;c.stroke();c.restore()}
  // eyes: x grows away from the nose, so both eyes share one drawing
  for(const s of[-1,1]){const far=Math.max(0,s*l),sq=1-far*.34;c.save();c.translate(o+s*7.7*(1-Math.abs(l)*.12)-far*s*2.2,0);c.scale(s*sq,1);
    if(lid>.88){const up=e==='laugh'||e==='happy';line(c,c=>{c.moveTo(-5.2,up?2.2:.8);c.quadraticCurveTo(0,up?-3.4:4,5.4,up?1.8:.4)},1.9);if(F)line(c,c=>{c.moveTo(5,up?1.6:.6);c.lineTo(7,up?.4:-.6)},1.3)}
    else{const yt=6.9*es*(1-lid),yb=4.4*es,p=c=>{c.moveTo(-5.3,1);c.bezierCurveTo(-4.4,-yt*.9,2.6,-yt-1,5.6,-.4);c.bezierCurveTo(4.6,yb,-3,yb+.8,-5.3,1);c.closePath()};
      c.beginPath();p(c);c.fillStyle='#fdfcf6';c.fill();c.save();c.clip();const ix=s*(gx*2.5+l*1),r=2.95*(E.eye?.84:1)*(kid?1.12:1);patch(c,c=>c.arc(ix,-.2,r,0,TAU),L.iris||'#4a3526');patch(c,c=>c.arc(ix,-.2,r*.58,0,TAU),'#120d18');patch(c,c=>c.arc(ix-s*1.1,-1.5,.95,0,TAU),'#fff');patch(c,c=>c.rect(-8,-9-yt*.0,16,9-yt*.75+1.5),'rgba(38,16,62,.22)');c.restore();
      line(c,c=>{c.moveTo(-5.3,1);c.bezierCurveTo(-4.4,-yt*.9,2.6,-yt-1,5.6,-.4);if(F)c.lineTo(7.4,-1.9)},F?2:1.75);line(c,c=>{c.moveTo(-3,yb*.72+.3);c.quadraticCurveTo(1,yb*.8+.6,5,.8)},.8);if(!kid)line(c,c=>{c.moveTo(-3.6,-yt*.8-2);c.quadraticCurveTo(1,-yt-2.6,5,-yt*.4-2)},.75,lineC)}
    // eyebrows get thin towards the ends
    const bc=L.hair==='old'||L.hair==='granny'?shade(L.hairCol,-.12):L.brow||(L.hair==='cap'?'#2a1e26':shade(L.hairCol,-.3)),bw=F?1.25:L.hair==='old'?2.3:1.75;c.translate(.4,-8.8+E.brow[0]*.5-(es-1)*4+(lid>.3&&lid<.9?1:0)-(mo?mo.o*1.1+(mo.b||0)*1.3:0)-(ac.brow||0)*(s>0?.65:.4));c.rotate(-E.brow[1]*.8);patch(c,c=>{c.moveTo(-5.4,-bw*.4);c.quadraticCurveTo(0,-2.4-bw,6.4,.9);c.quadraticCurveTo(0,-1.6+bw*.5,-5.2,bw*.9);c.closePath()},bc);c.restore()}
  // nose: a small shadow from the front, a clear bridge and tip when turned
  {const d=l<0?-1:1,q=Math.abs(l),nx=l*12.6,b=L.nose||(F||kid?.8:1.1),by=8+(b-1)*1.6,n=c=>{c.moveTo(o+d*q*1.6,-2.4);c.quadraticCurveTo(o+d*(1+q*1.4),2.4,nx+d*(1.5+b*1.6),by-2.2);c.quadraticCurveTo(nx+d*(1.8+b*1.8),by+.8,nx+d*.6,by+1)};
   patch(c,c=>{n(c);c.lineTo(o+d*q*.4-d*.6,by+.4);c.closePath()},d>0?shade(sk,-.12):shade(sk,.1));if(q>.22||!F)line(c,c=>{q>.22?n(c):(c.moveTo(o+d*1.7,2.6),c.quadraticCurveTo(o+d*(2.6+b),by-1,nx+d*.8,by+1))},1.15);line(c,c=>{c.moveTo(nx-d*(1.6+b),by-.2);c.quadraticCurveTo(nx-d*.6,by+1.5,nx+d*1.4,by+.9)},1.15)}
  if(L.glasses||old){for(const s of[-1,1]){const far=Math.max(0,s*l);line(c,c=>{const w=11.4*(1-far*.34),x=o+s*7.7*(1-Math.abs(l)*.12)-far*s*2.2;L.hair==='granny'?c.ellipse(x,1.6,w*.54,5.6,0,0,TAU):c.roundRect(x-w/2-.4,-2.6,w+.8,8,2.2)},1.35,L.hair==='granny'?'#7a3550':'#2a2530')}line(c,c=>{c.moveTo(o-2,.6);c.quadraticCurveTo(o,-.6,o+2,.6)},1.3);const N=sideOf(l,l<0?1:-1);line(c,c=>{c.moveTo(o+N.s*13,0);c.lineTo(N.ear-N.s*1,-1)},1.3)}
  // mouth
  c.save();c.translate(o*.98,14.6+(L.hair==='old'?1.2:0));c.scale(.5*(1-Math.abs(l)*.12),.5);
  mouthOf(c,E,e,mo);c.restore();
  if(L.hair==='old'||L.stache)form(c,c=>{const x=o*1.08,y=11;c.moveTo(x,y-1.4);c.bezierCurveTo(x-6,y-3,x-10,y+1,x-11,y+4.6);c.bezierCurveTo(x-7,y+4.8,x-3,y+4,x,y+2);c.bezierCurveTo(x+3,y+4,x+7,y+4.8,x+11,y+4.6);c.bezierCurveTo(x+10,y+1,x+6,y-3,x,y-1.4);c.closePath()},L.hair==='old'?L.hairCol:shade(L.hairCol,-.1),null,O*.7);
  c.save();c.scale(.56,.56);tears(c,E,o/.56,t);c.restore()}
/* ---------- round head ---------- a plain white ball with ink eyes and three short spikes of hair */
const BR=25,BY=-4;
function spikes(c,l,col){const x=-l*5;form(c,c=>{c.moveTo(x-10,BY-BR+3.4);c.quadraticCurveTo(x-13,BY-BR-5,x-17,BY-BR-8);c.quadraticCurveTo(x-9,BY-BR-8,x-5,BY-BR-4);c.quadraticCurveTo(x-4,BY-BR-12,x+1,BY-BR-17);c.quadraticCurveTo(x+3,BY-BR-10,x+5,BY-BR-4.6);c.quadraticCurveTo(x+9,BY-BR-9,x+16,BY-BR-10);c.quadraticCurveTo(x+12,BY-BR-4,x+10.6,BY-BR+3.2);c.quadraticCurveTo(x,BY-BR-1.6,x-10,BY-BR+3.4);c.closePath()},col,c=>patch(c,c=>c.rect(x+3,BY-BR-20,20,30)),O*.85)}
function ballHead(c,L,e,l,t,st,seed,mo,gx,ac,rim,away){const E=EMO[e]||EMO.neutral,sk=L.skin;
  form(c,c=>c.arc(0,BY,BR,0,TAU),sk,c=>patch(c,c=>{c.arc(0,BY,BR+2,0,TAU);c.moveTo(-5+BR*1.04,BY-6);c.arc(-7,BY-6,BR*1.08,0,TAU,true)},'rgba(70,60,120,.2)'));spikes(c,away?0:l,L.hairCol);if(rim)line(c,c=>c.arc(0,BY,BR-1.4,Math.PI*.86,Math.PI*1.34),1.6,rim);if(away)return;
  const o=l*12.5,bt=t+seed*1.7+Math.sin(t*.31+seed)*.6,cyc=((bt%3.1)+3.1)%3.1,lid=Math.max(E.lid,!st&&(cyc<.13||ac.blink)?.98:0),es=E.eye||1;
  for(const s of[-1,1]){const far=Math.max(0,s*l),x=o+s*9.4*(1-Math.abs(l)*.16)-far*s*1.6;c.save();c.translate(x,-3);c.scale(s*(1-far*.36),1);
    if(lid>.88){const up=e==='laugh'||e==='happy';line(c,c=>{c.moveTo(-4.6,up?2:0);c.quadraticCurveTo(0,up?-4.4:3,4.6,up?2:0)},2.1)}
    else{const h=6*es*(1-lid*.75),w=3.7*Math.sqrt(es);patch(c,c=>c.ellipse(s*gx*1.4,0,w,h,0,0,TAU),INK);patch(c,c=>c.ellipse(s*gx*1.4-s*1.2,-h*.42,1.35,Math.min(1.7,h*.34),0,0,TAU),'#fff');if(es>1.1)line(c,c=>c.ellipse(s*gx*1.4,0,w+2.2,h+2.2,0,0,TAU),1)}
    c.translate(.6,-11.4+E.brow[0]*.6-(mo?mo.o*1.1+(mo.b||0)*1.3:0)-(ac.brow||0)*(s>0?.65:.4));c.rotate(-E.brow[1]*.95);line(c,c=>{c.moveTo(-5,.6);c.quadraticCurveTo(0,-2,5.4,.6)},2.5);c.restore()}
  c.save();c.translate(o*.98,10.4);c.scale(.6*(1-Math.abs(l)*.12),.6);mouthOf(c,E,e,mo);c.restore();
  if(e==='angry')line(c,c=>{const x=-l*4-14,y=-20;c.moveTo(x-3,y-1);c.quadraticCurveTo(x-.6,y-.6,x-.4,y-3.4);c.moveTo(x+3,y+1);c.quadraticCurveTo(x+.6,y+.6,x+.4,y+3.4)},1.4,'#c8443a');
  c.save();c.scale(.56,.56);tears(c,E,o/.56,t);c.restore()}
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
export function drawProp(c,name,x,y,s=1,a=0,line=1.75){if(!PR[name])return;O=line;c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);c.lineCap='round';c.lineJoin='round';PR[name](c);c.restore();O=1.65}
// Each pose gives target positions for feet and hands; targets are blended, so nobody snaps between poses.
function pose(name,tt,dir,br,prop){const P={fl:[-13,-4],fr:[13,-4],hl:[-31,-55+br],hr:[31,-55-br*.6],ol:0,or:0,al:0,ar:0,lean:0,bob:0,bL:-1,bR:1};const side=(h,q,ang)=>{if(dir>0){P.hr=h(1);P.or=1;P.ar=ang}else{P.hl=h(-1);P.ol=1;P.al=-ang}};
  switch(name){
   case'hold':P.hl=[-6,-72+br];P.hr=[12,-74+br];break;
   case'press':P.hl=[-8,-78+br*.5];P.hr=[13,-80-Math.max(0,Math.sin(tt*2.2))**6*6];break;
   case'reach':P.lean=dir*(.1+.015*Math.sin(tt*2));side(q=>[q*62,-112+br*1.5],0,1.3);if(dir>0)P.hl=[-30,-62];else P.hr=[30,-62];P.fl[0]-=5;P.fr[0]+=5;break;
   case'point':P.lean=dir*.05;side(q=>[q*(57+Math.sin(tt*3)*2),-104+br],0,1.5);break;
   case'shock':P.hl=[-43+Math.sin(tt*17)*.8,-127+br*2];P.hr=[43+Math.sin(tt*19)*.8,-127-br*2];P.ol=P.or=1;P.al=-.35;P.ar=.35;P.lean=-dir*.06;break;
   case'wave':{const w=Math.sin(tt*8.5)*.34;P.hr=[60+w*17,-124-Math.abs(w)*4];P.or=1;P.ar=.15+w;P.lean=-.03;break}
   case'hang':{const u=.5-.5*Math.cos(tt*2.1),k=u*u*(3-2*u);P.bob=-32-k*26;P.fl=[-7,-34-k*24+Math.sin(tt*1.7)*2];P.fr=[7,-32-k*24-Math.sin(tt*1.7)*2];P.lean=Math.sin(tt*1.05)*.02;break}
   case'i0':P.hl=[13,-85+br];P.hr=[-13,-80+br];P.bob=1;break;
   case'i1':P.hl=[-21,-68];P.al=-.4;P.lean=.03;P.fr=[17,-4];break;
   case'i2':P.hl=[-3,-60+br];P.hr=[5,-61+br];break;
   case'i3':P.hr=[21,-103+Math.sin(tt*7)*1.5];P.lean=-.03;break;
   case'sleep':case'faint':case'drop':P.hl=[-29,-54];P.hr=[29,-54];P.fl=[-9,-4];P.fr=[9,-4];if(name==='drop')P.hr=[16,-104],P.ar=-.3;break;
   case'doze':P.hl=[-20,-58+br];P.hr=[20,-58+br];P.lean=.05*Math.sin(tt*.9);break;
   case'eat':{const q=Math.sin(tt*2.4),u=sm(q*1.4+.5);P.hr=[13-u*2,-80-u*27];P.hl=[-13,-76+br];break}
   case'drink':{const u=sm(Math.sin(tt*1.5-.6)*1.8+.7);P.hr=[14-u*2,-84-u*22];P.ar=-.2*u;P.hl=[-28,-58];P.lean=-.03*u;break}
   case'call':P.hr=[23,-117+br*.5];P.hl=[-15,-74+br];P.lean=.025*Math.sin(tt*1.1);break;
   case'read':P.hl=[-9,-84+br];P.hr=[14,-86+br];break;
   case'write':P.hl=[-9,-78+br*.5];P.hr=[12+Math.sin(tt*9)*3+Math.sin(tt*1.1)*3,-82+Math.cos(tt*11)*1.6];break;
   case'weep':{const u=Math.sin(tt*9)*1.4;P.hl=[-12,-113+u];P.hr=[12,-113+u];P.lean=.07;P.bob=4+Math.abs(Math.sin(tt*4.5))*2.4;break}
   case'pray':P.hl=[-20,-86+br*.5];P.hr=[20,-86+br*.5];P.ol=P.or=1;P.al=-.25;P.ar=.25;P.lean=.02*Math.sin(tt*.8);break;
   case'dance':{const q=tt*6.4,s=Math.sin(q/2),b=Math.abs(Math.sin(q/2));P.bob=-b*7;P.lean=s*.12;P.hl=[-40-s*8,-92-s*34];P.hr=[40-s*8,-92+s*34];P.ol=P.or=1;P.al=-.5;P.ar=.5;P.fl=[-14-s*4,-4-Math.max(0,s)*12];P.fr=[14-s*4,-4-Math.max(0,-s)*12];break}
   case'jump':{const u=(tt*1.5)%1,h=u<.22?0:Math.sin(Math.PI*(u-.22)/.78),q=u<.22?Math.sin(Math.PI*u/.22):0;P.bob=-h*30+q*10;P.fl=[-11,-4-h*36];P.fr=[11,-4-h*30];P.hl=[-34-h*8,-62-h*62];P.hr=[34+h*8,-62-h*62];P.ol=P.or=1;P.al=-.4;P.ar=.4;break}
   case'clap':{const u=Math.abs(Math.sin(tt*9));P.hl=[-4-u*15,-92];P.hr=[4+u*15,-92];P.ol=P.or=3;P.al=.3;P.ar=-.3;P.bob=-u*1.5;break}
   case'knock':{const u=Math.max(0,Math.sin(tt*11))*(tt*1.1%1<.62?1:0);side(q=>[q*(42+u*9),-108],0,0);P.ol=P.or=0;P.lean=dir*.05;if(dir>0)P.hl=[-29,-58];else P.hr=[29,-58];break}
   case'fight':{const q=(tt*2.3)%2,j=q<1?Math.sin(Math.PI*q)**3:0,z=q>=1?Math.sin(Math.PI*(q-1))**3:0,A=[dir*(17+j*46),-98-j*5],B=[dir*(9+z*52),-92-z*8];if(dir>0){P.hr=A;P.hl=B}else{P.hl=A;P.hr=B}P.lean=dir*(.06+.1*Math.max(j,z));P.bob=2-Math.abs(Math.sin(tt*7))*2.5;P.fl[0]-=5;P.fr[0]+=5;break}
   case'hide':P.bob=30;P.lean=dir*.06;P.fl=[-17,-4];P.fr=[17,-4];P.hl=[-17,-121+Math.sin(tt*23)*.6];P.hr=[17,-121-Math.sin(tt*21)*.6];break;
   case'hug':P.lean=dir*.07;P.hl=[dir*40-6,-92];P.hr=[dir*40+6,-100];P.bL=P.bR=dir;break;
   case'yawn':{const u=sm(Math.sin(tt*1.3-.4)*1.6+.6);P.hl=[-34-u*4,-60-u*78];P.hr=[14-u*2,-66-u*41];P.ol=u>.6?1:0;P.al=-.2;P.lean=-.05*u;P.bob=-u*2;break}
   case'search':P.hr=[17,-124+br*.4];P.ar=-1.2;P.hl=[-30,-60];P.lean=.05*Math.sin(tt*1.5);break;
   case'listen':P.hr=[25,-114+br*.4];P.or=1;P.ar=-.2;P.hl=[-29,-58];P.lean=.09;break;
   case'shiver':{const u=Math.sin(tt*38)*.9;P.hl=[13+u,-88];P.hr=[-13+u,-82];P.bob=4+Math.sin(tt*31)*.6;P.fl[0]=-8;P.fr[0]=8;break}
   case'cook':P.hl=[-20,-74];P.hr=[14+Math.cos(tt*4.5)*8,-78+Math.sin(tt*4.5)*3];P.lean=.03;break;
   case'pick':{const u=sm(Math.sin(Math.min(tt,1.9)*1.65)*1.5);P.bob=u*26;P.lean=dir*.5*u;P.fl=[-15,-4];P.fr=[15,-4];side(q=>[q*(30+u*8),-55+u*12],0,0);P.ol=P.or=0;break}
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
const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},bow=(p,q,k)=>k>0&&k<1?Math.sin(Math.PI*k)*Math.min(13,Math.abs(p[1]-q[1])*.2):0,mixP=(A,B,k)=>{if(k<=0)return A;const o={};for(const q in A)o[q]=Array.isArray(A[q])?[A[q][0]+(B[q][0]-A[q][0])*k+(q==='hl'?-1:q==='hr'?1:0)*bow(A[q],B[q],k),A[q][1]+(B[q][1]-A[q][1])*k]:q==='ol'||q==='or'||q==='bL'||q==='bR'?(k>.5?B[q]:A[q]):A[q]+(B[q]-A[q])*k;return o};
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
/* ---------- body ---------- s shoulder, w waist, h hip (half widths), a arm and g leg thickness */
const BODY={m:{s:21,w:16,h:15.6,a:6.3,g:7.6},f:{s:16.6,w:11.6,h:15.6,a:4.9,g:6.8},w:{s:23,w:24.5,h:21,a:7.1,g:8.6},o:{s:18.6,w:16.4,h:15.6,a:5.6,g:6.9},k:{s:16.4,w:14,h:14,a:5.6,g:7},r:{s:20,w:14.6,h:14.6,a:7,g:7.4},x:{s:28,w:18,h:16.4,a:9.4,g:9.6}};
const BAR=204;const WARM='rgba(255,226,150,.62)';
/* a.yaw: body direction, 0 = to the viewer, PI = away. a.gait: {w 0..1, ph steps, amp, run, rev}.
   a.talk: null or {t,left,e loudness,mo mouth,G gestures}. a.nod: 0..1 while listening. a.from/a.k: pose to blend out of.
   a.puff 0..1: out of breath. a.lis: feeling of the one who is speaking to this character. a.rim: colour of the light on the edge. */
export function drawCharacter(c,L,a,t,seed=0){
  const st=a.still,tt=st?0:t,look0=a.look||0,yaw=a.yaw||0,sy=Math.sin(yaw),cy=Math.cos(yaw),cw=Math.abs(cy),away=cy<-.3,W=a.gait?a.gait.w:0,run=W>0&&a.gait.run,dir=W>.3&&Math.abs(sy)>.3?(sy<0?-1:1):look0<0?-1:1,br=st?0:Math.sin(t*2.1+seed)*1.2,kid=L.scale<.8,T=a.talk,emo=a.emotion,name=a.pose==='walk'||a.pose==='run'?'stand':a.pose,B=BODY[kid?'k':L.body]||BODY.m,sit=Math.max(a.seated||0,name==='sit'?(a.from&&a.k<1?over(a.k):1):0),lie=a.lie||0;
  let P=pose(name,tt,dir,br,a.prop);if(a.from&&a.k<1)P=mixP(pose(a.from,tt,dir,br,a.prop),P,over(a.k));if(a.seated&&name!=='sit'){const S=pose('sit',tt,dir,br);P={...P,bob:P.bob+(S.bob-P.bob)*a.seated,fl:S.fl,fr:S.fr}}
  let head={},shake=0,tilt=0,brow=0,lift=0;const both=name==='read'||name==='write'||name==='hold'||name==='press'||name==='lift'||name==='push',busy=['lift','fall','push','hang','weep','sleep','faint','drop','hide','hug','shiver','fight','pray','clap','jump','dance','pick'].includes(name)||lie>0;
  // arms swing against the legs, bent when running
  const swing=(s,p)=>{const f=-Math.cos(TAU*(p-.04))*(a.gait.amp||1)*(run?27:19),bent=run?1:0,x=s*(23*cw+3)+sy*(f+(run?5:0))+(cw>.6?-s*Math.abs(f)*.12:0),y=(run?-80-Math.max(0,f)*.7+Math.max(0,-f)*.15:-57-Math.abs(f)*.16)-cy*f*(.12+.2*bent);return[x,y]};
  if(W>0&&!both){const g=a.gait,q=mixP(P,{...P,hl:swing(-1,g.ph),hr:swing(1,g.ph+.5),ol:0,or:0,al:0,ar:0,lean:0,bob:0},W);if(a.prop){q.hr=[P.hr[0]*(1-W)+(sy*14+17*cw)*W,P.hr[1]*(1-W)+(-68+Math.sin(TAU*2*g.ph)*1.5)*W]}P=q}
  if(T&&!busy&&!away){const G=T.G||[];let R=act('rest',dir,tt,T.e);const M=(A,B,k)=>{const m=(p,q)=>({h:[p.h[0]+(q.h[0]-p.h[0])*k,p.h[1]+(q.h[1]-p.h[1])*k],o:k>.45?q.o:p.o,a:p.a+(q.a-p.a)*Math.min(1,k)}),hk=Math.min(1,k),hd={};for(const z of['nod','shake','tilt','up','brow'])hd[z]=(A.head[z]||0)*(1-hk)+(B.head[z]||0)*hk;return{L:m(A.L,B.L),R:m(A.R,B.R),head:hd,bob:A.bob+(B.bob-A.bob)*k,lean:A.lean+(B.lean-A.lean)*k}};
    let S=R;for(const g of G){if(T.t<g.a)break;S=M(S,act(g.kind,dir,T.t-g.a,T.e),over((T.t-g.a)/.34));if(T.t>g.b)S=M(S,R,sm((T.t-g.b)/.35))}
    const k=sm(T.t/.22)*sm(T.left/.3+.1),free=1-W*.45,keep=both||!!a.prop&&name!=='reach'&&name!=='point';head=S.head;const q={...P,bob:P.bob+S.bob,lean:P.lean*.6+S.lean};
    if(!both){q.hl=S.L.h;q.ol=S.L.o;q.al=S.L.a;if(!keep){q.hr=S.R.h;q.or=S.R.o;q.ar=S.R.a}}
    if(sit>.5){q.bob=P.bob;q.fl=P.fl;q.fr=P.fr;q.hl=[q.hl[0],q.hl[1]-3];if(!keep)q.hr=[q.hr[0],q.hr[1]-3]}
    P=mixP(P,q,k*free);shake=(head.shake||0)*k;tilt=(head.tilt||0)*k*dir*.1;brow=(head.brow||0)*k;lift=((head.up||0)*-1.5+(head.nod||0)*Math.max(0,Math.sin(T.t*6))*2.6)*k}
  // the feeling shows in the whole body
  let jx=0,drop=0,lb=0,hb=0;if(!st){if(emo==='scared'){jx=Math.sin(t*41)*.55;lb-=dir*.03}else if(emo==='angry'){lb+=dir*.035;jx=T?Math.sin(t*33)*.35*T.e:0}else if(emo==='sad'||emo==='cry'||emo==='tired'){drop=2.6;lb+=dir*.02;if(emo==='cry')hb=Math.max(0,Math.sin(t*9.5))*1.6}else if(emo==='laugh'){hb=-Math.abs(Math.sin(t*9))*2.4;tilt-=dir*.05}else if(emo==='happy'&&T)hb=-T.e*2;
    if(a.lis==='angry')lb-=dir*.05*(a.lk||0);else if(a.lis&&!T)lb+=dir*.025*(a.lk||0);if(a.jump)hb-=a.jump*7}
  let{fl,fr,hl,hr,ol,or,al,ar,bL,bR}=P,lean=P.lean+lb+(st?0:Math.sin(t*1.05+seed)*.01)+(T?dir*.02*T.e:0),bob=P.bob+hb*.6-(T?T.e*1.6:0),puff=a.puff||0;if(st)bob=P.bob;if(sit)bob+=16*sit;
  const shift=st||W>.5||sit||lie?0:Math.sin(t*.55+seed*2)*2;let sway=shift+jx;
  if(puff>0){const q=Math.sin(t*8.5);lean+=dir*.17*puff;bob+=(4+q*2.2)*puff;if(!T&&!a.prop&&!both){hl=[hl[0]+(-15-hl[0])*puff,hl[1]+(-46-hl[1])*puff];hr=[hr[0]+(15-hr[0])*puff,hr[1]+(-46-hr[1])*puff]}}
  // the gestures are written for a small body: move their hands onto this one, never further than an arm reaches
  const wide=B.s/21,to=([x,y],s)=>{const low=cl((y+80)/22),X=x*(.72+.34*wide)*(1-.2*low*(W>.3?0:1)),Y=-78+(y+55)*1.25,S=[s*B.s*(.42+.58*cw),SH+9],d=Math.hypot(X-S[0],Y-S[1]),k=d>54?54/d:1;return[S[0]+(X-S[0])*k,S[1]+(Y-S[1])*k]};if(L.hair==='ball'&&(name==='call'||name==='listen'||name==='i3'))hr=[hr[0]+9,hr[1]+3];hl=to(hl,-1);hr=to(hr,1);const hang=name==='hang'&&!W;if(hang){const y=-BAR-bob;hl=[-B.s-5,y];hr=[B.s+5,y]}
  // legs: each foot rests on one spot of the ground, then swings to the next one
  let feet=null;if(W>0){const g=a.gait,A=(g.amp||1)*(run?33:33),duty=run?.35:.6,f=p=>{p=((p%1)+1)%1;if(p<duty){const u=p/duty;return{x:A-2*A*u,y:0,r:(u<.22?-.38*(1-u/.22):u>.62?(u-.62)/.38*.75:0)*(g.rev?.4:1)}}const u=(p-duty)/(1-duty),e=u*u*(3-2*u);return{x:-A+2*A*e,y:-Math.sin(Math.PI*Math.min(1,u*1.08))*(run?30:12)*(run?1-u*.35:1),r:.75*(1-u)*(1-u*.5)-.38*Math.max(0,u-.5)*2}},l=f(g.ph),r=f(g.ph+.5);feet=[l,r];
    const q=TAU*2;bob=bob*(1-W)+W*(run?Math.cos(q*(g.ph-.175))*5-3:-Math.cos(q*(g.ph-.3))*2.2+3);sway=sway*(1-W)+W*Math.sin(TAU*(g.ph-.05))*-2*cw;lean=lean*(1-W*.5)+W*sy*(run?.15:.04)*(g.rev?-1:1)}
  if(hang){const y=-BAR;for(const s of[-1,1])form(c,c=>c.rect(s*74-3.4,y-4,6.8,BAR+4),'#3f64a0',c=>patch(c,c=>c.rect(s*74+.6,y-6,6,BAR+8)));form(c,c=>c.rect(-80,y-2.4,160,4.8),'#a9b3c2',c=>patch(c,c=>c.rect(-90,y+.4,180,4)));for(const s of[-1,1])form(c,c=>c.roundRect(s*74-6,y-6,12,12,2),'#e2dccb')}
  const settle=a.from&&a.k<1?Math.sin(a.k*Math.PI)*.02:0,sq=1-settle+(st?0:Math.sin(t*2.1+seed)*.003);
  c.save();c.translate(sway*.3,bob);c.scale(2-sq,sq);
  const wear=L.wear||(L.apron?'dress':L.tie?'suit':kid?'tee':'shirt'),short=wear==='tee'||wear==='polo'||wear==='tank',skirt=wear==='dress',nearS=sy>0?-1:1,skin2=shade(L.skin,-.42),bare=skirt||L.shorts;
  // a plain wooden chair
  if(sit>.4&&!a.noseat){const y=-42-bob,w='#8a5a34';c.globalAlpha=cl((sit-.4)*4);for(const s of[-1,1])form(c,c=>c.rect(s*(B.s+6)-2.4,y-54,4.8,54),w);for(const q of[-44,-31])form(c,c=>c.roundRect(-B.s-6,y+q-8,B.s*2+12,8,2),w);for(const s of[-1,1])form(c,c=>c.rect(s*(B.s+4)-2.4,y,4.8,40),w,c=>patch(c,c=>c.rect(s*(B.s+4),y,5,40)));form(c,c=>c.roundRect(-B.s-8,y-2,B.s*2+16,7,2),w);c.globalAlpha=1}
  const legs=[-1,1].map(s=>{const b=s<0?fl:fr,k=s*(B.h-B.g*.98)*(.35+.65*cw),q=feet?feet[s<0?0:1]:null;let x=b[0]*(1-W)*(.6+.4*cw),y=b[1],rot=0,up=0;if(sit){x=x*(1-sit)+(s*15*(.5+.5*cw)+sy*20)*sit;y=y*(1-sit)-4*sit}if(q){x+=W*(k*1.05+Math.max(-1,Math.min(1,sy*1.09))*q.x);y=y*(1-W)+W*(-4+q.y-cy*-q.x*.2);rot=q.r*W;up=q.y}return{s,hip:[k+sway,HIP],f:[x,y-bob],rot,up,z:q?q.x*cy:0}});
  legs.sort((p,q)=>Math.abs(sy)>.3?(p.s===nearS?1:-1):p.z-q.z);const knees=[];
  for(const g of legs){const sd=Math.abs(sy)*(sy<0?-1:1),toe=W*sd+(1-W)*(sd*.8+g.s*.3*cw),ank=[g.f[0]-toe*1.5,g.f[1]-5-Math.max(0,g.rot)*6],dx=ank[0]-g.hip[0],dy=ank[1]-g.hip[1],D=Math.hypot(dx,dy)||1,far=D>82?82/D:1,an=[g.hip[0]+dx*far,g.hip[1]+dy*far],bend=Math.abs(sd)>.25?-sd*1.05:-g.s*.22-(W>0?-g.s*.08:0);
    let kn=elbow(g.hip,an,bend,41.2);if(sit)kn=[kn[0]*(1-sit)+(g.s*14*(.5+.5*cw)+sy*21)*sit,kn[1]*(1-sit)+(-47-bob)*sit];knees.push(kn,an);
    const base=skirt?(L.tights||L.skin):L.shorts?L.skin:L.legs,col=g.s===nearS||cw>.75?base:shade(base,-.16),q=skirt?.74:1,lo=B.g*(bare?.62:.76);limb(c,[[g.hip,kn,B.g*q,B.g*.86*q],[kn,an,B.g*.86*q,lo]],col);
    if(!bare){const nx=kn[0]-g.hip[0],b=nx>=0?1:-1;line(c,c=>{c.moveTo(kn[0]-B.g*.6*b,kn[1]-2);c.quadraticCurveTo(kn[0],kn[1]+1,kn[0]+B.g*.3*b,kn[1]-1.5)},1,shade(L.legs,-.42));line(c,c=>{c.moveTo(an[0]-lo*.9,an[1]-3.6);c.quadraticCurveTo(an[0],an[1]-1.6,an[0]+lo*.8,an[1]-4)},1,shade(L.legs,-.42))}
    else if(L.shorts){const m=[g.hip[0]+(kn[0]-g.hip[0])*.62,g.hip[1]+(kn[1]-g.hip[1])*.62];limb(c,[[g.hip,m,B.g*1.06,B.g*1.1]],L.legs)}
    // shoe: a real side view when the foot points sideways, a rounded toe when it points to the viewer
    c.save();c.translate(an[0],an[1]+5);c.rotate(g.rot*(sd<0?-1:1)*Math.abs(sd));const f=Math.abs(toe),d=toe<0?-1:1,Ln=6.4+8.6*f,ht=8.4;c.scale(d,1);const sh=c=>{c.moveTo(-5.6-f*1.2,3);c.quadraticCurveTo(-6.6-f*1.4,-3,-4.6,-ht);c.lineTo(4.6,-ht);c.bezierCurveTo(5.4+f*1.5,-4.8,Ln,-4.4-(1-f)*1.6,Ln,1.2);c.lineTo(Ln-.4,3);c.closePath()};
    form(c,sh,L.shoe,c=>{patch(c,c=>c.rect(-14,.6,40,4),shade(L.shoe,rgb(L.shoe).reduce((a,b)=>a+b)>600?-.28:.55));patch(c,c=>c.ellipse(d>0?Ln:-6,-2,6,9,0,0,TAU))},O*.9);for(const q of[0,2.6])line(c,c=>{c.moveTo(1.4+q*(.4+f*.6),-6.4+q);c.lineTo(5+q*(.4+f*.9),-6.2+q*.9)},.9);c.restore()}
  c.translate(sway,HIP);c.rotate(lean);c.translate(0,-HIP);
  const tw=.72+.28*cw,sx=s=>s*(B.s-B.a*.62)*(.42+.58*cw)-(W>0?sy*Math.cos(TAU*(a.gait.ph+(s>0?.5:0)))*3*W:0),sleeve=wear==='tank'?null:short?.62:1;
  const arm=(s,h,o,ang,grip)=>{const S=[sx(s),SH+8+B.a*.3],q=s<0?bL:bR,side=Math.abs(sy)>.55&&W>.2,u=h[0]-S[0],T0=Math.max(sm((S[1]-h[1])/20),sm((u*s-2)/26)),k=q!==s?q*.62:side?(sy>0?1:-1)*(run?.95:.4):s*(1.32*T0-.6),E=elbow(S,h,k,28.2),r=B.a,back=!(s===nearS||cw>.75),top=back?shade(L.top,-.16):L.top,fa=Math.atan2(h[0]-E[0],E[1]-h[1]),an=o?ang:fa+(both?(s<0?.25:-.25):0),hz=(kid?.98:L.body==='f'?.84:B===BODY.x?1.16:1)*1.06,th=o?-s:h[0]>S[0]+6*s===(s>0)?-s:-s,sk=back?shade(L.skin,-.12):L.skin;
   const kind=grip?4:o;if(sleeve===1){limb(c,[[S,E,r,r*.86],[E,h,r*.88,r*.72]],top);hand(c,h,sk,an,kind,th,hz);const u=[(h[0]-E[0]),(h[1]-E[1])],n=Math.hypot(...u)||1;u[0]/=n;u[1]/=n;const cf=[[h[0]-u[0]*4.4,h[1]-u[1]*4.4],[h[0]-u[0]*1,h[1]-u[1]*1],r*.8,r*.78];band(c,cf,wear==='jacket'||wear==='suit'||wear==='coat'?(L.cuff||L.trim):shade(top,-.12));
     line(c,c=>{const b=k>=0?1:-1;c.moveTo(E[0]-u[1]*r*.5*b,E[1]+u[0]*r*.5*b);c.quadraticCurveTo(E[0]+u[0]*2,E[1]+u[1]*2,E[0]+u[1]*r*.4*b+u[0]*3,E[1]-u[0]*r*.4*b+u[1]*3)},1,shade(L.top,-.42))}
   else{const m=[S[0]+(E[0]-S[0])*.72,S[1]+(E[1]-S[1])*.72],big=B===BODY.x||B===BODY.r;limb(c,[[S,E,r*(big?1.05:.9),r*(big?.86:.7)],[E,h,r*(big?.92:.74),r*.6]],sk);if(big)line(c,c=>{c.moveTo(S[0]+(E[0]-S[0])*.45+s*r*.5,S[1]+(E[1]-S[1])*.45);c.quadraticCurveTo(S[0]+(E[0]-S[0])*.7,S[1]+(E[1]-S[1])*.72,E[0]+s*r*.1,E[1]-3)},1,skin2);hand(c,h,sk,an,kind,th,hz);if(short&&wear!=='tank')limb(c,[[S,m,r*1.04,r*1.1]],top)}};
  const front=name==='hold'||name==='press'||name==='read'||name==='write',held=()=>drawProp(c,a.prop,hr[0]+(a.prop==='bag'?0:3*Math.sign(hr[0]||1)),hr[1]+(a.prop==='bag'?25:-1),.86),stretch=(name==='reach'||name==='point')&&W<.3&&!T;
  const arms=[[-1,hl,ol,al],[1,hr,or,ar]],show=([s,h,o,g])=>{const own=s>0&&a.prop&&!front&&name!=='lift'&&!stretch;if(own)held();arm(s,h,o,g,own)};
  if(name==='lift')drawProp(c,a.prop||'weight',0,Math.min(hl[1]-10,-150),1.6);
  // an arm goes in front of the body when the hand is over it, or when it is the near arm of someone seen from the side
  const ahead=([s,h])=>!front&&(stretch&&s===dir||(sit>.5&&!away?true:away?false:Math.abs(sy)>.55?s===nearS:Math.abs(h[0])<B.s*tw+2&&h[1]<-88));
  if(!front)arms.filter(q=>!ahead(q)).forEach(show);if(front&&away){arm(-1,hl,0,0);arm(1,hr,0,0)}
  // head: turns with the body, but never further than a neck allows
  const lo=Math.max(-.95,sy*1.02-.95),hi=Math.min(.95,sy*1.02+.95),look=Math.max(lo,Math.min(hi,look0+(shake?Math.sin(t*11)*.3*shake:0)+(name==='search'?Math.sin(tt*1.5)*.8:0))),nod=(a.nod||0)*Math.max(0,Math.sin(t*5.2+seed))*2.2,hs=kid?1.36:L.body==='x'?.94:1.04;
  const onHead=()=>{c.save();c.translate(look*1.6+sy*3,SH-5);c.rotate((st?0:Math.sin(t*1.3+seed)*.018)+look*.02-lean*.55+tilt+(T?Math.sin(T.t*2.3+seed)*.03+dir*T.e*.03:0)+(a.nod?.03*dir:0)+(drop?dir*.05:0));c.scale(hs,hs);c.translate(0,HY-SH+4+br*.3+nod+drop+lift+(['read','write','eat','cook','pray','weep','doze'].includes(name)&&!T?2.6+(name==='doze'?Math.max(0,Math.sin(t*1.1))*3:0):0)+hb*.5-(T?T.e*1.4:0)-(W?Math.cos(TAU*2*(a.gait.ph-.38))*.9*W:0))};
  if(L.hair==='long'&&!away){onHead();hairBack(c,'long',L.hairCol,look);c.restore()}
  // neck
  const nk=L.body==='f'||kid?4.9:B===BODY.x?9:6.6;form(c,c=>{c.moveTo(-nk+sy*2.4,-146);c.lineTo(-nk-1.4,SH);c.lineTo(nk+1.4,SH);c.lineTo(nk+sy*2.4,-146);c.closePath()},L.skin,c=>patch(c,c=>c.ellipse(sy*3+2,-141,nk+4,7.4,0,0,TAU),'rgba(60,18,40,.34)'));
  // body
  c.save();c.scale(tw,1);const dk=shade(L.top,-.42),low=wear==='coat'?-46:skirt?-92:wear==='jacket'||wear==='suit'?-75:-79,hw=B.h+(low>-80?1.6:.6),trunk=c=>{c.moveTo(-nk-.6,SH-3.4);c.quadraticCurveTo(-B.s+5,SH-.6,-B.s+.4,SH+7);c.bezierCurveTo(-B.s+1.4,SH+18,-B.w-.6,-110,-B.w,-101);c.bezierCurveTo(-B.w-.2,-95,-hw,-91,-hw,low);c.quadraticCurveTo(0,low+3.4,hw,low);c.bezierCurveTo(hw,-91,B.w+.2,-95,B.w,-101);c.bezierCurveTo(B.w+.6,-110,B.s-1.4,SH+18,B.s-.4,SH+7);c.quadraticCurveTo(B.s-5,SH-.6,nk+.6,SH-3.4);c.closePath()},f=sy*9,shadow=c=>{patch(c,c=>{c.moveTo(B.s*.5,SH-12);c.quadraticCurveTo(B.w*.34,-112,B.w*.55,-100);c.quadraticCurveTo(B.h*.7,-88,B.h*.5,low+6);c.lineTo(60,low+6);c.lineTo(60,SH-12);c.closePath()});line(c,c=>{c.moveTo(-B.w*.98,-99);c.quadraticCurveTo(-B.w*.5,-96.5,-B.w*.3,-99);c.moveTo(B.w*.95,-103);c.quadraticCurveTo(B.w*.6,-100,B.w*.45,-101.5)},1,dk);line(c,c=>{c.moveTo(-B.s+7,SH+13);c.quadraticCurveTo(-B.s+9,SH+20,-B.s+7,SH+26);c.moveTo(B.s-7,SH+13);c.quadraticCurveTo(B.s-9,SH+20,B.s-7,SH+26)},1,dk)};
  // skirt over the moving legs
  if(skirt){const kx=knees.map(q=>q[0]/tw),hem=sit?-34-bob:-34,l=Math.min(-B.h-2.5,...kx.map(v=>v-6)),r=Math.max(B.h+2.5,...kx.map(v=>v+6)),fl2=W*Math.sin(TAU*2*(a.gait?a.gait.ph:0))*1.6,sk=c=>{c.moveTo(-B.w-.6,-99);c.bezierCurveTo(-B.h-3,-88,l-1,-60,l-2+fl2,hem);c.quadraticCurveTo((l+r)/2,hem+5,r+2+fl2,hem);c.bezierCurveTo(r+1,-60,B.h+3,-88,B.w+.6,-99);c.closePath()};form(c,sk,L.top,c=>{patch(c,c=>{c.moveTo(B.w*.4,-104);c.quadraticCurveTo(B.h*.5,-70,r*.45,hem+8);c.lineTo(r+30,hem+8);c.lineTo(r+30,-104);c.closePath()});for(const q of[-.55,-.1,.4,.72])line(c,c=>{c.moveTo(q*B.w*.8,-94);c.quadraticCurveTo(q*B.h*1.1,-66,(q>0?r:-l)*q*1.02,hem+1)},1,dk)})}
  form(c,trunk,wear==='jacket'&&!away?L.top:L.top,c=>{
   if(away){shadow(c);line(c,c=>{c.moveTo(0,SH+6);c.lineTo(0,low)},.9,dk);return}
   if(wear==='jacket'||wear==='suit'||wear==='coat'){const x=f*.8,ow=wear==='suit'?5.4:8;patch(c,c=>{c.moveTo(x-9.4,SH-8);c.lineTo(x+9.4,SH-8);c.lineTo(x+(wear==='suit'?1.6:ow),wear==='suit'?-99:low+6);c.lineTo(x-(wear==='suit'?1.6:ow),wear==='suit'?-99:low+6);c.closePath()},wear==='coat'&&L.inner||L.inner||'#f3ecda');
     if(wear!=='suit')for(let y=SH+13;y<low;y+=11)line(c,c=>c.arc(x+1,y,.9,0,TAU),1.1,'rgba(40,20,40,.55)');
     if(L.tie||wear==='suit')form(c,c=>{const y=SH+1;c.moveTo(x-2.6,y);c.lineTo(x+2.6,y);c.lineTo(x+1.7,y+4.6);c.lineTo(x+3.4,-100);c.lineTo(x,-95);c.lineTo(x-3.4,-100);c.lineTo(x-1.7,y+4.6);c.closePath()},L.tieCol||'#a63a38',null,1.2);shadow(c);
     // lapels
     for(const s of[-1,1]){const p=c=>{c.moveTo(x+s*7,SH-6);c.lineTo(x+s*13.4,SH+10);c.lineTo(x+s*10,SH+12.5);c.lineTo(x+s*11.4,SH+17);c.lineTo(x+s*(wear==='suit'?1.8:ow),wear==='suit'?-99:SH+34);c.lineTo(x+s*(wear==='suit'?3:5.4),SH+8);c.closePath()};form(c,p,shade(L.top,s>0?-.1:.08),null,1.25);line(c,c=>{c.moveTo(x+s*(wear==='suit'?1.7:ow),wear==='suit'?-99:SH+30);c.lineTo(x+s*(wear==='suit'?3.4:ow),low+5)},1.4)}
     if(wear==='suit')for(const y of[-94,-86])line(c,c=>c.arc(x+4,y,1,0,TAU),1.2);for(const s of[-1,1])line(c,c=>{c.moveTo(s*(B.w-3),-90);c.lineTo(s*(B.w-10),-88.6)},1.2,dk)}
   else{shadow(c);const x=f;if(wear==='shirt'||wear==='dress'||wear==='uniform'){line(c,c=>{c.moveTo(x,SH+4);c.quadraticCurveTo(x+f*.12,-104,x*.8,low+4)},1.1,dk);for(let y=SH+13;y<low-3;y+=10.4)patch(c,c=>c.arc(x*.96+2.2,y,1.15,0,TAU),shade(L.top,-.5))}
     if(wear==='shirt'||wear==='uniform'){line(c,c=>{c.rect(x*.6+8.4,SH+17,7,7.6)},1,dk)}
     if(wear==='polo')line(c,c=>{c.moveTo(x-2.4,SH+3);c.lineTo(x-2.4,SH+18);c.lineTo(x+2.4,SH+18);c.lineTo(x+2.4,SH+3)},1.1,dk);
     if(wear==='tee'){line(c,c=>c.ellipse(x*.7,SH-3,9.6,7.8,0,0,Math.PI),1.1,dk);if(L.stripe)for(const y of[-116,-106,-96])patch(c,c=>c.rect(-40,y,80,4.6),L.trim)}
     if(wear==='tank'){for(const s of[-1,1])patch(c,c=>{c.moveTo(s*(B.s*.58),SH-10);c.quadraticCurveTo(s*(B.s*.66),SH+13,s*(B.s+4),SH+21);c.lineTo(s*40,SH-10);c.closePath()},L.skin);patch(c,c=>c.ellipse(x*.6,SH-4,B.s*.4,15,0,0,TAU),L.skin);line(c,c=>{for(const s of[-1,1]){c.moveTo(s*(B.s*.58),SH-10);c.quadraticCurveTo(s*(B.s*.66),SH+13,s*(B.s+4),SH+21)}c.moveTo(x*.6+B.s*.4,SH-4);c.ellipse(x*.6,SH-4,B.s*.4,15,0,0,Math.PI)},1.4);line(c,c=>{c.moveTo(x*.6,SH+1);c.lineTo(x*.6,SH+9)},1,skin2);patch(c,c=>c.rect(B.s*.5,SH-10,40,30),'rgba(38,16,62,.18)')}
     if(L.belt)form(c,c=>c.rect(-40,-90,80,7),'#3a2a24',null,1.2),form(c,c=>c.roundRect(x-3.6,-90.6,7.2,8,1),'#d9a93a',null,1);
     if(wear==='uniform'){patch(c,c=>c.rect(-40,-88,80,6.4),'#1c1a26');form(c,c=>{c.moveTo(x*.6-13.5,SH+15);c.lineTo(x*.6-10,SH+13);c.lineTo(x*.6-6.5,SH+15);c.quadraticCurveTo(x*.6-7,SH+21,x*.6-10,SH+23);c.quadraticCurveTo(x*.6-13,SH+21,x*.6-13.5,SH+15);c.closePath()},'#e8bd4a',null,1)}}});
  // apron
  if(skirt&&L.apron&&!away){const x=f*.7,A='#f1ece0',k=knees.map(q=>q[0]/tw),m=(Math.min(...k)+Math.max(...k))/2;form(c,c=>{c.moveTo(x-8.4,SH+17);c.lineTo(x+8.4,SH+17);c.lineTo(x+9.4,-98);c.bezierCurveTo(B.h*.9+x*.4,-86,m+13,-62,m+13,-42);c.quadraticCurveTo(m,-37.5,m-13,-42);c.bezierCurveTo(m-13,-62,-B.h*.9+x*.4,-86,x-9.4,-98);c.closePath()},A,c=>{patch(c,c=>{c.moveTo(x+3,SH);c.quadraticCurveTo(x+4,-80,m+4,-36);c.lineTo(60,-36);c.lineTo(60,SH);c.closePath()});line(c,c=>{c.moveTo(-40,-98);c.lineTo(40,-98);c.moveTo(m-7,-78);c.lineTo(m+7,-78);c.lineTo(m+6.4,-66);c.lineTo(m-6.4,-66);c.closePath()},1.1,shade(A,-.4))},O*.8);line(c,c=>{c.moveTo(x-8.4,SH+17);c.lineTo(x-7.4,SH-1);c.moveTo(x+8.4,SH+17);c.lineTo(x+7.4,SH-1)},2.4,shade(A,-.16))}
  // open shirt collar with the neck showing between the two points
  if(!away&&wear!=='tee'&&wear!=='tank'&&!L.scarf){const x=f*.8,cc=wear==='jacket'||wear==='suit'||wear==='coat'?(L.inner||'#f3ecda'):wear==='uniform'||wear==='polo'?shade(L.top,-.12):L.trim,tight=L.tie||wear==='suit';patch(c,c=>{c.moveTo(x-6.4,SH-5);c.lineTo(x+6.4,SH-5);c.lineTo(x,SH+(tight?1:9));c.closePath()},shade(L.skin,-.16));for(const s of[-1,1])form(c,c=>{c.moveTo(x+s*(nk+.6),SH-9);c.quadraticCurveTo(x+s*(nk+4.6),SH-5,x+s*(nk+4),SH+1);c.lineTo(x+s*(tight?6.4:8),SH+(tight?7:12));c.lineTo(x+s*.4,SH+(tight?0:8.4));c.quadraticCurveTo(x+s*4,SH-2,x+s*(nk+.6),SH-9);c.closePath()},cc,s>0?c=>patch(c,c=>c.rect(x+3,SH-10,20,30)):null,O*.72)}
  if(L.scarf){const S=L.trim;if(!away){c.save();c.translate(9*cy-sy*4,SH+4);c.rotate((st?0:Math.sin(t*2.6+seed)*.05)-lean*1.4+W*sy*(run?.75:.35)+(W?Math.sin(TAU*2*a.gait.ph)*.1*W:0));form(c,c=>{c.moveTo(-4.4,-2);c.lineTo(5,-2);c.lineTo(6,25);c.lineTo(-5,25);c.closePath()},S,c=>{patch(c,c=>c.rect(1.4,-4,9,40));for(const x of[-3,0,3])line(c,c=>{c.moveTo(x,20);c.lineTo(x,25)},.9,shade(S,-.4))},O*.8);c.restore()}form(c,c=>{c.moveTo(-nk-5,SH-7);c.quadraticCurveTo(0,SH-1,nk+5,SH-7);c.quadraticCurveTo(nk+10,SH+1,nk+3,SH+7);c.quadraticCurveTo(0,SH+12,-nk-3,SH+7);c.quadraticCurveTo(-nk-10,SH+1,-nk-5,SH-7);c.closePath()},S,c=>{patch(c,c=>c.rect(3,SH-10,30,30));for(const q of[-6,0,6])line(c,c=>{c.moveTo(q-3,SH-4);c.quadraticCurveTo(q,SH+3,q-1,SH+9)},.95,shade(S,-.38))},O*.85)}
  // warm light along one edge
  if(a.rim)line(c,c=>{c.moveTo(-B.s+3,SH+5);c.quadraticCurveTo(-B.s+2,SH+12,-B.w+1.4,-108)},1.5,a.rim);c.restore();
  if(front&&!away){const q=sy*13;arm(-1,[hl[0]+q-3,hl[1]],0,0,true);if(a.prop)drawProp(c,a.prop,3+q,hl[1]-8+br*.4,.98);arm(1,[hr[0]+q+3,hr[1]],name==='press'?2:0,name==='press'?-.7:0,name!=='press'&&name!=='write')}
  const fore=front?[]:arms.filter(ahead),drawFore=()=>fore.forEach(q=>{if(stretch&&q[0]===dir&&a.prop){drawProp(c,a.prop,q[1][0]+dir*8,q[1][1]-6,.9);arm(...q,true)}else show(q)});const top=fore.some(q=>q[1][1]<-131&&!stretch);if(!top)drawFore();
  const mo=T&&T.mo&&T.mo.v>.02?T.mo:name==='eat'?{o:.05+.3*Math.abs(Math.sin(t*7)),w:.1,te:0,to:0,v:1}:name==='yawn'&&Math.sin(tt*1.3-.4)>-.1?{o:.75*sm(Math.sin(tt*1.3-.4)*1.6+.4),w:-.7,te:0,to:.5,v:1}:T&&T.mo;
  onHead();
  if(L.hair==='ball')ballHead(c,L,emo,look,t,st,seed,mo,(st?0:Math.sin(Math.floor(t/1.7+seed*.6)*12.9)*.5*(T?.3:.6))+look*.5,{blink:a.blink,brow},a.rim,away);
  else if(away)form(c,c=>c.ellipse(0,-1,17,21,0,0,TAU),L.skin),nape(c,L.hair,L.hairCol,L.skin);
  else{const J=JAW[kid?'k':L.body==='x'?'w':L.body]||JAW.m,l=look,A=[sideOf(l,-1),sideOf(l,1)],cover=L.hair==='long'||L.hair==='curly'&&L.body==='f',jaw=T&&T.mo&&T.mo.v>.02?T.mo.o*2.6:0;
   if(L.hair!=='long')hairBack(c,L.hair,L.hairCol,l);for(const S of A)if(!cover&&S.m<.12&&S.f<.35)ear(c,S,L.skin,L.ears||1);
   form(c,skull(l,J,jaw),L.skin,c=>{patch(c,c=>{const x=l*5;c.moveTo(12+x,-30);c.quadraticCurveTo(15+x*.8,-4,11.6+x*.8,8);c.quadraticCurveTo(8+x,18,1+x,24+jaw);c.lineTo(40,30);c.lineTo(40,-30);c.closePath()},'rgba(96,30,50,.2)');if(L.hair!=='bald')patch(c,c=>{c.rect(-30,-30,60,20.5);c.ellipse(l*5,-10,17,4.6,0,0,TAU)},'rgba(70,20,46,.2)')});
   hairFront(c,L.hair,L.hairCol,l);for(const S of A)if(!cover&&S.m>=.12)ear(c,S,L.skin,L.ears||1);
   const gz=st?0:(Math.sin(Math.floor(t/1.7+seed*.6)*12.9)*.5)*(T?.3:a.lis?.15:.6)+look*.5;face(c,L,emo,l,t,st,seed,mo,gz,{blink:a.blink,brow});
   if(a.rim){const k=l*2.6,S=A[0];line(c,c=>{L.hair==='cap'||L.hair==='old'?0:L.hair==='bald'?(c.moveTo(S.E+1.6,-4),c.bezierCurveTo(S.E+1.8,-15,-11-k,-22,-3-k,-22.4)):(c.moveTo(S.E*1.09,-9),c.bezierCurveTo(S.E*1.07,-17,-13-k,-25,-5-k,-28))},1.4,a.rim)}}
  c.restore();if(top)drawFore();c.restore()}
export const POSES=['stand','hold','press','reach','point','shock','wave','cheer','hang','sleep','faint','doze','eat','drink','call','read','write','weep','pray','dance','jump','clap','knock','fight','hide','hug','yawn','search','listen','shiver','cook','pick','think','lift','push','fall','sit','talk','sad','run','walk'];
