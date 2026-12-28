// Where every character is at any moment. Steps are counted from the distance covered, so feet stay planted.
import {OUTDOOR,REST} from './sets.js';import {when} from './acting.js';
const sm=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)},DT=1/60,WALK=1.12,RUN=2.5;
// the middle of the way of somebody who goes to bed during the scene
export const ax=a=>a.bed&&a.to!=null?a.x*.35+a.to*.65:a.x;
export const zone=s=>s.vehicle?2.9:s.set==='street'?4.3:OUTDOOR.includes(s.set)?1.3:.5;
// how far the camera stands: close enough for large characters, far enough that everybody fits
export const reach=d=>{if(d.actors.some(a=>a.pose==='hang'))return 4.9;if(d.vehicle)return d.shot==='wide'?5.7:4.3;const A=d.actors,c=mid(d),w=A.length?Math.max(...A.map(a=>Math.max(Math.abs(a.x-c),a.go==='to'||a.bed&&a.to!=null?Math.abs(a.to-c):0,a.go==='pace'?Math.abs(a.x-c)+.75:0)))+.72:0;const walks=A.some(a=>a.enter||a.leave||a.go||a.pose==='walk'||a.pose==='run'||a.pose==='sit'||a.pose==='cheer'||a.pose==='hang');return Math.max(floor(d)?4.2:d.shot==='wide'?3.95:walks?3.5:2.75,w/.5777)};
// somebody who ends up on the ground must stay in the picture
export const floor=d=>d.actors.some(a=>a.pose==='faint'||a.pose==='drop')||(d.acts||[]).some(q=>q.act==='faint'||q.act==='drop');
// how high the camera looks: at the chest when it is close, lower for children
export const aim=(d,P)=>{const r=reach(d),A=d.actors,h=A.length?Math.max(...A.map(a=>P.cast[a.who].scale||1)):1;return d.actors.some(a=>a.pose==='hang')?1.36:['control','library'].includes(d.set)?1.32:floor(d)?.72:Math.max(.75,Math.min(1.3,1.98*h-(r+.5)*.27))};
// half the visible width at an actor's depth, and the middle of the picture
const half=(d,a)=>Math.tan(Math.PI/10)*16/9*(reach(d)+zone(d)-a.z);const mid=d=>d.actors.length?d.actors.reduce((s,a)=>s+ax(a),0)/d.actors.length*(d.actors.some(a=>a.bed)?.85:.6):0;
const speed=(run,s)=>(run?RUN:WALK)*(.55+.45*s),cycle=(run,s)=>(run?1.886:1.1)*s;
const runs=a=>a.pose==='run',strolls=a=>!a.enter&&!a.leave&&!a.go&&(a.pose==='walk'||a.pose==='run');
const seg=(t,x0,z0,x1,z1,v,o={})=>{const D=Math.hypot(x1-x0,z1-z0),ta=o.fly?0:.28,td=o.out?0:.32;return{t,x0,z0,x1,z1,D,v,ta,td,T:D/v+(ta+td)/2,...o}};
const along=(g,u)=>{if(u<=0)return 0;if(u>=g.T)return g.D;const{v,ta,td,T}=g;if(u<ta)return v*u*u/2/ta;if(u>T-td)return g.D-v*(T-u)**2/2/td;return v*(u-ta/2)};
// the walks of one actor in a scene of the given length
function plan(d,a,dur,size,pace=size,ev=[]){const run=runs(a),v=speed(run,strolls(a)?pace:size),W=half(d,a),c=mid(d),G=[];let x=a.x,z=a.z;const push=(...q)=>{const g=seg(...q);G.push(g);x=g.x1;z=g.z1;return g};
 if(d.frozen&&a.still)return G;
 if(a.enter)push(0,c+a.enter*(W+.45),z,x,z,v*1.08,{run,fly:1});
 else if(strolls(a)){const team=d.actors.filter(strolls),dir=team.length>1?(d.move==='left'?-1:1):a.look<0?-1:1,big=(d.shot==='wide'?3.9:2.7)*(team.length>1?.66:1),D=Math.min(v*(dur+.2),big);const all=D<big-.01,x1=all?x+dir*D*.45:x,x0=x1-dir*D,lim=W+.45;push(0,team.length>1?x0:Math.max(c-lim,Math.min(c+lim,x0)),z,x1,z,v,{run,fly:1,out:all})}
 let t=G.length?G[0].T+.1:.3;
 if(a.go==='to')push(t,x,z,a.to,z,v,{run});
 else if(a.go==='forward'){const z1=z+.55;G.length||(z-=1.05);push(G.length?t:0,x,z,x,z1,v*.85,{run,fly:!G.length})}
 else if(a.go==='away')push(Math.max(t,Math.min(dur*.35,1.2)),x,z,x+(x>0?-.25:.25),Math.max(z-(OUTDOOR.includes(d.set)?3.2:1.5),-1.25),v*.9,{run,away:1});
 else if(a.go==='back')push(Math.max(t,.55),x,z,x-(a.look<0?-1:1)*.62,z-.12,.72,{rev:1});
 else if(a.go==='pace'){let k=x>.4?-1:1;while(t<dur-1.2&&G.length<60){const g=push(t,x,z,a.x+(k>0?.75:-.75),z,v*.82,{});t=g.t+g.T+.45;k=-k}}
 for(const q of ev){if(q.act==='sleep'&&a.bed&&a.pose!=='sleep'){const b=REST[d.set];q.go=Math.max(t,q.t);const g=push(q.go,x,z,b.x,b.z+.62,v*1.05,{});q.t=g.t+g.T;t=q.t+.1}else if(q.act==='hug'&&!G.length){const o=d.actors.reduce((m,b)=>b!==a&&(!m||Math.abs(b.x-a.x)<Math.abs(m.x-a.x))?b:m,null),x1=o.x+(x<o.x?-.5:.5)*(.5+.5*size);if(Math.abs(x1-x)>.1){const g=push(Math.max(t,q.t-.4),x,z,x1,z+.05,v*1.1,{});q.t=g.t+g.T-.25;t=q.t+.4}}}
 if(a.leave){const g=seg(0,x,z,c+a.leave*(W+.55),z,v*1.05,{run,out:1});g.t=Math.max(G.length?G[G.length-1].t+G[G.length-1].T+.1:.25,dur-g.T);G.push(g)}
 return G}
// how much earlier a scene must start talking, and how much longer it must last, so nobody talks while out of the picture
export function room(d,P){let lead=0,tail=0;const first=d.lines[0],last=d.lines[d.lines.length-1];for(const a of d.actors){const s=P.cast[a.who].scale||1;if(a.enter&&first&&first.who&&!d.frozen){const g=plan(d,{...a,leave:null,go:null},9,s)[0];lead=Math.max(lead,g.T*(first.who===a.who?.62:.45))}if(a.leave&&!d.frozen){const g=plan(d,{...a,enter:null,go:null,pose:a.pose==='run'?'run':'stand'},0,s).pop();tail=Math.max(tail,g.T*(last&&last.who?.95:.35))}if(a.go&&a.go!=='pace'&&!a.enter){tail=Math.max(tail,.3)}}for(const q of d.acts||[]){const end=d.lines.length-1;if(q.j===end){const late=q.end||q.k>q.n*.45;tail=Math.max(tail,q.act==='sleep'&&d.actors[q.i].pose!=='sleep'?(late?4.4:2.6):late?(q.end?1.9:1.3):0)}}return{lead,tail,least:d.actors.some(strolls)&&!d.frozen?2.8:0}}
// what the body does: a list of stages, each with a pose that is blended out of the one before
const STAY=['sleep','sit','faint','drop','hide','hug','read','write','eat','call','pray','cook','doze','shiver'],LAST={jump:2,clap:2.6,knock:2,yawn:2.7,reach:1.9,pick:2.1,laugh:3,drink:3.6,fight:3.2},DOWN=['faint','drop'];
export const ITEM={eat:'food',drink:'cup',call:'phone',read:'book',write:'letter'},MOOD={sleep:'asleep',doze:'asleep',faint:'asleep',weep:'cry',laugh:'laugh',yawn:'tired',shiver:'scared',hide:'scared'};
function stages(d,a,ev,nr){const base=a.pose==='walk'||a.pose==='run'?'stand':a.pose,chair=base==='sit'||base==='doze',S=[{t:-9,act:base,seat:chair?1:0,lie:base==='sleep'||DOWN.includes(base)?1:0,bed:base==='sleep'?1:0}];
 for(const q of ev){let p=S[S.length-1];if(q.act===p.act&&STAY.includes(q.act))continue;if(q.go!=null&&(p.seat||p.lie)){S.push({t:q.go-.3,act:'stand',seat:0,lie:0,bed:0});p=S[S.length-1]}
  const n={t:q.t,act:q.act,item:q.item,seat:p.seat,lie:p.lie,bed:p.bed};if(p.back&&p.back<=q.t+.1){S.push({...p.home,t:p.back});Object.assign(n,{seat:p.home.seat,lie:p.home.lie,bed:p.home.bed})}
  if(q.act==='wake'){if(!p.lie)continue;n.act='sit';n.seat=1;n.lie=0}else if(q.act==='stand'){n.seat=n.lie=n.bed=0}else if(q.act==='sit'||q.act==='doze'){n.seat=1;n.lie=0}else if(q.act==='sleep'){n.lie=1;n.seat=0;n.bed=1}else if(DOWN.includes(q.act)){n.lie=1;n.seat=n.bed=0}else if(['jump','dance','hide','hug','fight','pick'].includes(q.act)){n.seat=n.lie=0}else if(p.lie){n.lie=0;n.seat=1}
  if(!STAY.includes(q.act)&&!['wake','stand'].includes(q.act)){n.back=q.t+(LAST[q.act]||Math.max(3,q.end-q.t+.7));n.home={act:n.seat?'sit':base==='sit'||base==='sleep'||n.act===base?'stand':base,seat:n.seat,lie:0,bed:n.bed}}S.push(n)}
 const z=S[S.length-1];if(z.back)S.push({...z.home,t:z.back});for(let i=1;i<S.length-1;i++)if(S[i].t>S[i+1].t)S[i+1].t=S[i].t+.05;
 return t=>{let i=0;while(i<S.length-1&&t>=S[i+1].t)i++;const q=S[i],p=S[i-1]||q,u=t-q.t,mix=(f,T,w=0)=>p[f]+(q[f]-p[f])*sm((u-w)/T),bed=q.bed||p.bed&&u<1?1:0;
  return{pose:q.act==='laugh'?(q.seat?'sit':'stand'):q.act,act:q.act,item:q.item||ITEM[q.act],from:p===q?null:p.act==='laugh'?'stand':p.act,u,k:Math.min(1,u/(q.lie!==p.lie?.7:.45)),seated:mix('seat',.5,q.lie<p.lie?.3:0),lie:q.lie===p.lie?q.lie:q.lie?(q.bed?sm((u-.35)/.95):Math.pow(Math.min(1,Math.max(0,u)/.62),2)):1-sm(u/.95),bed,cover:q.lie&&q.bed?(p===q?1:sm((u-1.35)/.8)):p.lie&&p.bed&&u<.5?1-sm(u/.5):0,changed:p!==q}}}
const memo=new WeakMap();
export function tracks(d,s,P){let r=memo.get(s);if(r&&r.d===d)return r;const dur=s.end-s.start,n=Math.ceil(dur/DT)+2;const pace=Math.min(...d.actors.filter(strolls).map(a=>P.cast[a.who].scale||1),1.2);r=d.actors.map((a,k)=>{const size=P.cast[a.who].scale||1,ev=(d.acts||[]).filter(q=>q.i===k).map(q=>{const l={dur:s.lines[q.j].dur,lips:s.lines[q.j].lips},at=s.lines[q.j].at-s.start;return{act:q.act,item:q.item,t:Math.max(.05,q.end?at+l.dur+.1:at+when(l,q.k,q.n)[0]-.2),end:at+l.dur}}).sort((p,q)=>p.t-q.t).filter((q,i,E)=>!(q.act==='sleep'&&E.slice(0,i).some(p=>p.act==='sleep')&&!E.slice(0,i).some(p=>p.act==='wake'))),G=plan(d,a,dur,size,pace,ev),up=a.leave&&G.length&&(ev.length||a.pose==='sit')&&ev.push({act:'stand',t:G[G.length-1].t-.4,end:dur}),state=stages(d,a,ev,k),X=new Float32Array(n),Z=new Float32Array(n),H=new Float32Array(n),w=new Float32Array(n),Y=new Float32Array(n),A=new Float32Array(n),steps=[];let ph=k%2?.8:.3;
  for(const g of G){const N=Math.max(1,Math.round(g.D/cycle(g.run,size)*2))/2;g.N=N;g.amp=Math.min(1.12,g.D/N/cycle(g.run,size));g.ph=ph;ph+=N*(g.rev?-1:1)}
  const other=d.actors.find(b=>b!==a),ax=a.go==='to'?a.to:a.x,rest=other?(other.x>ax?.3:-.3):0,face=g=>{let q=Math.atan2(g.x1-g.x0,g.z1-g.z0);if(g.rev)return(g.x0>g.x1?1:-1)*.62;const m=Math.abs(q);if(m>1.17&&m<2)q=Math.sign(q)*1.17;return q};
  let y=null,vy=0,last=null;for(let i=0;i<n;i++){const t=i*DT;let g=null,pos=[G.length?G[0].x0:a.x,G.length?G[0].z0:a.z],phs=.3,am=1,want=a.pose==='sit'?rest*.5:rest;
   for(const q of G){if(t<q.t-.16)break;g=q}
   if(g){const u=t-g.t,p=along(g,u),k=g.D?p/g.D:1;pos=[g.x0+(g.x1-g.x0)*k,g.z0+(g.z1-g.z0)*k];phs=g.ph+g.N*k*(g.rev?-1:1);am=g.amp;const on=u<g.T-.12;want=on||g.away?face(g):want;if(u>0&&u<g.T)w[i]=(g.fly?1:sm(u/.2))*(g.out?1:sm((g.T-u)/.2))}
   if(y===null)y=want;const acc=(want-y)*150-vy*22;vy+=acc*DT;y+=vy*DT;X[i]=pos[0];Z[i]=pos[1];H[i]=phs;A[i]=am;Y[i]=y;const f=Math.floor(phs*2);if(last!==null&&f!==last&&w[i]>.3)steps.push(t);last=f}
  return{state,G,n,X,Z,H,w,Y,A,steps,run:G.some(g=>g.run),
   at(t){const q=Math.max(0,Math.min(n-1.001,t/DT)),i=q|0,f=q-i,l=o=>o[i]+(o[i+1]-o[i])*f;let g=null;for(const s of G)if(t>=s.t-.05)g=s;return{x:l(X),z:l(Z),ph:l(H),w:l(w),yaw:l(Y),amp:A[i],run:!!(g&&g.run),rev:!!(g&&g.rev),since:g&&t>g.t+g.T?t-g.t-g.T:-1}},
   moving(t){return G.some(g=>t>g.t-.1&&t<g.t+g.T-.25)}}});r.d=d;memo.set(s,r);return r}
