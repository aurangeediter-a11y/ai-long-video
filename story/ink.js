// Draws a 3D scene like an inked cartoon background: flat light, and dark lines where shapes, corners or parts meet.
import * as T from './lib/three.module.js';
export class Ink{
 constructor(){this.parts=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute float oid;varying vec3 n;varying float o;void main(){n=normalMatrix*normal;o=oid;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;varying float o;void main(){vec3 m=normalize(n);gl_FragColor=vec4(m.xy*.5+.5,o,1.);}'});
  this.mat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{A:{value:null},D:{value:null},px:{value:new T.Vector2()},part:{value:new T.Vector2(1,1)},nf:{value:new T.Vector2()},far:{value:26}},vertexShader:'varying vec2 u;uniform vec2 part;void main(){u=uv*part;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 u;uniform sampler2D A,D;uniform vec2 px,nf;uniform float far;
float z(vec2 p){float d=texture2D(D,p).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
float near;
float edge(vec2 d,float c,vec4 a){vec2 p=u+d,q=u-d;float r=z(p),s=z(q),m=min(r,s);near=min(near,m);vec4 b=texture2D(A,p),e=texture2D(A,q);
 return max(smoothstep(.02,.06,abs(r+s-2.*c)/min(c,m)),.8*max(smoothstep(.16,.42,length(b.xy-e.xy)),smoothstep(.03,.07,abs(b.z-e.z))));}
void main(){float c=z(u);near=c;vec4 a=texture2D(A,u);float k=max(edge(vec2(px.x,0.),c,a),edge(vec2(0.,px.y),c,a));gl_FragColor=vec4(.075,.06,.115,k*mix(.9,.16,smoothstep(5.,far,near)));}`});
  this.quad=new T.Mesh(new T.PlaneGeometry(2,2),this.mat);this.quad.frustumCulled=false;this.page=new T.Scene();this.page.add(this.quad);this.eye=new T.Camera()}
 target(w,h){if(!this.rt||this.rt.width!==w||this.rt.height!==h){this.rt&&this.rt.dispose();this.rt=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),minFilter:T.LinearFilter,magFilter:T.LinearFilter})}return this.rt}
 // w: line width in pixels. area: [width, height] when only the lower left part of the canvas is used
 draw(gl,scene,cam,W,H,w,area){const A=area||[W,H];gl.setViewport(0,0,...A);gl.setScissor(0,0,...A);gl.setScissorTest(!!area);const late=[];scene.traverse(n=>{if(n.userData.noink===2&&n.visible){n.visible=false;late.push(n)}});gl.render(scene,cam);const rt=this.target(W,H);rt.viewport.set(0,0,...A);rt.scissor.set(0,0,...A);rt.scissorTest=!!area;const bg=scene.background,fog=scene.fog,hid=[],m=this.mat.uniforms;scene.traverse(n=>{if((n.isPoints||n.isSprite||n.userData.noink)&&n.visible){n.visible=false;hid.push(n)}});
  scene.background=null;scene.fog=null;scene.overrideMaterial=this.parts;const auto=gl.shadowMap.needsUpdate;gl.shadowMap.needsUpdate=false;gl.setRenderTarget(rt);const c=gl.getClearColor(new T.Color()),a=gl.getClearAlpha();gl.setClearColor('#808000',1);gl.clear();gl.render(scene,cam);gl.setRenderTarget(null);gl.setClearColor(c,a);
  scene.overrideMaterial=null;scene.background=bg;scene.fog=fog;hid.forEach(n=>n.visible=true);gl.shadowMap.needsUpdate=auto;m.A.value=rt.texture;m.D.value=rt.depthTexture;m.px.value.set(w/2/W,w/2/H);m.part.value.set(A[0]/W,A[1]/H);m.nf.value.set(cam.near,cam.far);const k=gl.autoClear;gl.autoClear=false;gl.render(this.page,this.eye);
  // painted people and wire go over the lines of what is behind them
  if(late.length){const on=[];scene.traverse(n=>{if(n.isMesh&&n.visible&&!late.includes(n)){n.visible=false;on.push(n)}});late.forEach(n=>n.visible=true);scene.background=null;gl.render(scene,cam);scene.background=bg;on.forEach(n=>n.visible=true)}gl.autoClear=k;gl.setScissorTest(false)}
 dispose(){this.rt&&this.rt.dispose();this.parts.dispose();this.mat.dispose();this.quad.geometry.dispose()}
}
