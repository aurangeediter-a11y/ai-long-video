// Script in, frames out: draw(t) paints the exact frame for time t, so preview and export are identical.
import * as T from './lib/three.module.js';import {buildSet,truck,glass} from './sets.js';import {drawCharacter} from './characters.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)};
export class Film{
 constructor(canvas,project,timeline,{W=1920,H=1080,subs=true}={}){Object.assign(this,{P:project,TL:timeline,W,H,subs,lang:timeline.lang});canvas.width=W;canvas.height=H;this.c=canvas.getContext('2d');
  this.gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});this.gl.setSize(W,H,false);this.gl.shadowMap.enabled=true;this.gl.shadowMap.type=T.PCFShadowMap;this.gl.toneMapping=T.NoToneMapping;this.cam=new T.PerspectiveCamera(36,W/H,.05,80);this.S=[];this.blur=document.createElement('canvas')}
 scene(i){if(this.S[i])return this.S[i];const d=this.P.scenes[i],g=buildSet(d.set,d.time),night=d.time==='night',R={g,actors:[]};if(d.truck)R.truck=truck(g);if(d.glass)R.glass=glass(g);
  (d.actors||[]).forEach((a,k)=>{const cv=document.createElement('canvas');cv.width=cv.height=1024;const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
   const m=new T.Mesh(new T.PlaneGeometry(2.4,2.4),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.04,color:night?'#e2d6ee':'#ffffff',side:T.DoubleSide,fog:false}));m.castShadow=true;const L=this.P.cast[a.who];m.scale.setScalar(L.scale);g.add(m);R.actors.push({a,m,tx,x:cv.getContext('2d'),L,k})});
  // keep only nearby scenes in memory, so long films stay light
  this.S.forEach((o,j)=>{if(o&&Math.abs(j-i)>1){o.g.traverse(n=>{n.geometry&&n.geometry.dispose();if(n.material){n.material.map&&n.material.map.dispose();n.material.dispose()}});delete this.S[j]}});return this.S[i]=R}
 draw(t){const TL=this.TL.scenes;let i=TL.findIndex(s=>t<s.end);if(i<0)i=TL.length-1;const s=TL[i],d=this.P.scenes[i],R=this.scene(i),dur=s.end-s.start,lt=t-s.start,u=cl(lt/dur),{c,W,H,cam}=this;
  const fz=d.frozen?1:d.freezeAt!=null?cl((u-d.freezeAt)*dur/.35):0,fT=d.freezeAt!=null?d.freezeAt*dur:0,wt=d.frozen?0:d.freezeAt!=null?Math.min(lt,fT):lt;
  for(const o of R.actors){const{a,m,L,x,tx}=o;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1024,1024);x.setTransform(1024/240,0,0,1024/240,512,1024*(1-8/240));drawCharacter(x,L,{...a,still:false},(a.still?wt:lt)+i*3,o.k+i);tx.needsUpdate=true;
   const q=a.slide?ease(1-Math.pow(1-u,2)):1,sx=a.slide?a.slide[0]*(1-q):0,sz=a.slide&&a.slide[1]?a.slide[1]*(1-q):0,gy=d.set==='street'&&(a.z+sz>3.6||a.z+sz<-1.4)?.11:0;m.position.set(a.x+sx,1.2*L.scale-.08*L.scale+gy,a.z+sz)}
  if(R.truck){const p=d.truck==='drive'?-9+9.4*Math.pow(u,1.25):.1;R.truck.position.set(p,0,1.9);R.truck.rotation.y=-.12;R.truck.userData.wheels.forEach(w=>w.rotation.z=-p/.46);if(d.truck==='drive')R.truck.position.y=Math.abs(Math.sin(lt*22))*.025}
  if(R.glass){R.glass.position.set(.2,1.36+.5*(1-Math.pow(cl(wt/(fT||1)),2)),.55);R.glass.rotation.z=-.7*cl(wt/(fT||1));R.glass.scale.setScalar(1.5)}
  if(d.set==='watch'){const k=R.g.userData;k.hands[2].rotation.y=-Math.floor(wt*2)*Math.PI/15-ease((wt*2%1)*6)*Math.PI/15;k.btn.position.z=-1.46+.1*ease(1-Math.abs(lt-fT)/.18);k.watch.rotation.y=.12}
  this.camera(d,u,lt,fT);const gl=this.gl;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(d.shot==='close'){R.actors.forEach(o=>o.m.visible=false);gl.shadowMap.enabled=true;gl.render(R.g,cam);const b=this.blur,bw=b.width=W>>2,bh=b.height=H>>2;const bc=b.getContext('2d');bc.filter='blur(2.2px)';bc.drawImage(gl.domElement,0,0,bw,bh);c.imageSmoothingQuality='high';c.drawImage(b,2,2,bw-4,bh-4,0,0,W,H);
   if(fz)this.grey(fz);R.actors.forEach(o=>o.m.visible=true);const bg=R.g.background;R.g.background=null;const hid=[];R.g.children.forEach(n=>{if(!n.isLight&&!R.actors.some(o=>o.m===n)&&n.visible){n.visible=false;hid.push(n)}});gl.setClearColor(0,0);gl.render(R.g,cam);c.drawImage(gl.domElement,0,0);hid.forEach(n=>n.visible=true);R.g.background=bg}
  else if(fz){ // moving people keep their colour while the world turns grey
   const mv=R.actors.filter(o=>!o.a.still);gl.render(R.g,cam);c.drawImage(gl.domElement,0,0);this.grey(fz);if(mv.length){const mats=[];R.g.traverse(n=>{if(n.isMesh&&!mv.some(o=>o.m===n)){n.material.colorWrite=false;mats.push(n.material)}});const bg=R.g.background;R.g.background=null;gl.setClearColor(0,0);gl.render(R.g,cam);c.drawImage(gl.domElement,0,0);mats.forEach(m=>m.colorWrite=true);R.g.background=bg}}
  else{gl.render(R.g,cam);c.drawImage(gl.domElement,0,0)}
  if(d.freezeAt!=null&&lt>fT&&lt<fT+.9){const k=(lt-fT)/.9;c.lineWidth=70*(1-k);c.strokeStyle=`rgba(190,235,255,${.75*(1-k)})`;c.beginPath();c.arc(W/2,H/2,ease(k)*W*.75,0,7);c.stroke();c.fillStyle=`rgba(255,255,255,${.55*Math.max(0,1-k*5)})`;c.fillRect(0,0,W,H)}
  const v=c.createRadialGradient(W/2,H*.48,H*.5,W/2,H/2,W*.66);v.addColorStop(0,'rgba(20,10,50,0)');v.addColorStop(1,'rgba(20,10,50,.38)');c.fillStyle=v;c.fillRect(0,0,W,H);
  if(d.count)this.count(d,s,t);if(this.subs)this.sub(d,s,t);
  const tl=this.TL.total,f=Math.min(cl(t/.4),cl((tl-t)/.5));if(f<1){c.fillStyle=`rgba(12,8,28,${1-f})`;c.fillRect(0,0,W,H)}}
 grey(k){const{c,W,H}=this;c.save();c.globalCompositeOperation='saturation';c.globalAlpha=.86*k;c.fillStyle='#808080';c.fillRect(0,0,W,H);c.globalCompositeOperation='soft-light';c.globalAlpha=.55*k;c.fillStyle='#4a86d8';c.fillRect(0,0,W,H);c.restore()}
 camera(d,u,lt,fT){const e=ease(u)*.5+u*.5,f=d.focus,cam=this.cam;let p,l;if(d.set==='watch'){p=[.5-.35*e,4.7-1*e,2.7-.7*e];l=[.1,0,-.22]}
  else if(d.set==='street'){p={wide:[.8,2.15,10.6],medium:[0,1.75,5.6],close:[0,1.55,3.5]}[d.shot].slice();l=f?f.slice():[1.2,1.15,1.5];if(f&&d.shot!=='wide'){p[0]+=f[0];p[2]+=f[2]-.2}else if(f){p[0]=f[0]+.9;p[2]=8.6}}
  else{p={wide:[.5,1.75,6.9],medium:[.2,1.6,5.3],close:[0,1.5,3.6]}[d.shot].slice();l=f?f.slice():d.shot==='wide'?[.05,1.3,0]:[.2,1.2,0]}
  const m={in:[0,0,-.95],out:[0,0,.9],left:[-.9,0,0],right:[.9,0,0]}[d.move]||[0,0,0];if(d.set!=='watch'){const k=d.shot==='close'?.5:1;p=p.map((v,j)=>v+m[j]*(d.move==='left'||d.move==='right'?e-.5:e)*k)}
  if(d.truck==='drive'){const s=.03*u;p[0]+=Math.sin(lt*31)*s;p[1]+=Math.cos(lt*27)*s}cam.position.set(...p);cam.lookAt(...l)}
 count(d,s,t){const{c,W,H}=this,txt=this.P.scenes[this.TL.scenes.indexOf(s)][this.lang],parts=txt.split(/(?<=[.!?])\s+/),L=txt.length;let at=0,n=-1,st=0;parts.forEach((p,i)=>{const b=s.voiceAt+s.voice*at/L;if(i>0&&t>=b){n=i-1;st=b}at+=p.length+1});if(n<0||d.count[n]==null)return;
  const k=cl((t-st)/.22),z=1.5-.5*ease(k);c.save();c.translate(W*.8,H*.36);c.scale(z,z);c.globalAlpha=k;c.font=`900 ${H*.3}px Fredoka, "Baloo 2", "Arial Rounded MT Bold", sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=H*.035;c.strokeStyle='#2a1d47';c.strokeText(d.count[n],0,0);c.fillStyle='#ffcf3f';c.fillText(d.count[n],0,0);c.restore()}
 sub(d,s,t){const{c,W,H}=this,w=d[this.lang].split(' '),L=d[this.lang].length;const ch=[];let cur=[];for(const x of w){if(cur.length&&(cur.join(' ').length+x.length>30||/[.?!,]$/.test(cur[cur.length-1])&&cur.join(' ').length>9)){ch.push(cur);cur=[]}cur.push(x)}ch.push(cur);
  let pos=0,pick=null;for(const k of ch){const st=s.voiceAt+s.voice*pos/L;if(t>=st)pick={k,st,pos};pos+=k.join(' ').length+1}if(!pick||t>s.voiceAt+s.voice+.1)return;
  const pr=(t-s.voiceAt)/s.voice*L-pick.pos,z=.92+.08*ease((t-pick.st)/.12);c.save();c.translate(W/2,H*.895);c.scale(z,z);c.font=`700 ${Math.round(H*.056)}px Fredoka, "Baloo 2", "Arial Rounded MT Bold", sans-serif`;c.textBaseline='middle';c.lineJoin='round';const sp=c.measureText(' ').width*1.1,ws=pick.k.map(x=>c.measureText(x).width);let x=-(ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1))/2,q=0;
  pick.k.forEach((o,i)=>{const on=pr>=q&&pr<q+o.length+1;c.lineWidth=H*.016;c.strokeStyle='#2a1d47';c.strokeText(o,x,0);c.fillStyle=on?'#ffcf3f':'#ffffff';c.fillText(o,x,0);x+=ws[i]+sp;q+=o.length+1});c.restore()}
}
