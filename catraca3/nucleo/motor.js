// Motor 3D pequeno das Catracas: lê o mesmo formato .mesh do projeto, com a mesma luz do visor original.
export const calmo=matchMedia('(prefers-reduced-motion: reduce)');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
export {hex};
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---------- quatérnios ----------
export const giro=([x,y,z],a)=>{const s=Math.sin(a/2);return [x*s,y*s,z*s,Math.cos(a/2)];};
export const vezes=([x,y,z,w],[a,b,c,d])=>[w*a+x*d+y*c-z*b,w*b-x*c+y*d+z*a,w*c+x*b-y*a+z*d,w*d-x*a-y*b-z*c];

// ---------- malhas ----------
const cache=new Map();
function desempacota(b64){
 const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
 const d=new DataView(u.buffer),v=d.getUint32(0,true),n=d.getUint32(4,true),out=new Float32Array(n*9);
 for(let i=0;i<n;i++){
  const o=8+12*d.getUint16(8+12*v+2*i,true),k=i*9;
  for(let j=0;j<3;j++){out[k+j]=d.getInt16(o+2*j,true)/4096;out[k+3+j]=d.getInt8(o+6+j)/127;out[k+6+j]=d.getUint8(o+9+j)/255;}
 }
 return out;
}
export async function malhas(arquivo){
 if(!cache.has(arquivo))cache.set(arquivo,fetch(new URL('malhas/'+arquivo+'.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('malha '+arquivo+': '+r.status);return r.json();})
  .then(j=>Object.fromEntries(Object.entries(j).map(([k,v])=>[k,desempacota(v)]))).catch(e=>{cache.delete(arquivo);throw e;}));
 return cache.get(arquivo);
}

// ---------- sólidos feitos na hora (casas do tabuleiro) ----------
export function prisma(pts,y0,y1,cor,topo=cor,ch=0){
 const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]),lado=hex(cor),tampa=hex(topo),out=[];
 const q=pts.map(([x,z])=>{const d=Math.hypot(x-c[0],z-c[1])||1,k=1-ch*1.25/d;return [c[0]+(x-c[0])*k,c[1]+(z-c[1])*k];});
 const tri=(a,b,d,cor)=>{
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);
  const m=[(a[0]+b[0]+d[0])/3-c[0],(a[1]+b[1]+d[1])/3-(y0+y1)/2,(a[2]+b[2]+d[2])/3-c[1]];
  if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(x=>-x);
  for(const p of [a,b,d])out.push(...p,...n,...cor);
 };
 pts.forEach((p,i)=>{
  const j=(i+1)%pts.length,r=pts[j],a=[p[0],y0,p[1]],b=[r[0],y0,r[1]],a2=[p[0],y1-ch,p[1]],b2=[r[0],y1-ch,r[1]],a3=[q[i][0],y1,q[i][1]],b3=[q[j][0],y1,q[j][1]];
  tri(a,b,b2,lado);tri(a,b2,a2,lado);if(ch){tri(a2,b2,b3,tampa);tri(a2,b3,a3,tampa);}
  tri([c[0],y1,c[1]],a3,b3,tampa);
 });
 return new Float32Array(out);
}
export function tingir(dados,cor){ // mesma peça, outra tinta: guarda só o claro e escuro
 const c=hex(cor),o=new Float32Array(dados);let m=0;for(let i=6;i<o.length;i+=9)m=Math.max(m,o[i],o[i+1],o[i+2]);
 for(let i=6;i<o.length;i+=9){const l=Math.max(o[i],o[i+1],o[i+2])/m;o[i]=c[0]*l;o[i+1]=c[1]*l;o[i+2]=c[2]*l;}return o;
}
export function juntar(...partes){ // [malha,x,y,z,giro]
 const n=partes.reduce((a,[m])=>a+m.length,0),o=new Float32Array(n);let k=0;
 for(const [m,x=0,y=0,z=0,ry=0] of partes){const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<m.length;i+=9,k+=9){o[k]=m[i]*c+m[i+2]*s+x;o[k+1]=m[i+1]+y;o[k+2]=-m[i]*s+m[i+2]*c+z;o[k+3]=m[i+3]*c+m[i+5]*s;o[k+4]=m[i+4];o[k+5]=-m[i+3]*s+m[i+5]*c;o[k+6]=m[i+6];o[k+7]=m[i+7];o[k+8]=m[i+8];}}
 return o;
}
export const disco=(r,h,cor,topo,n=28)=>prisma(Array.from({length:n},(_,i)=>[r*Math.cos(i*2*Math.PI/n),r*Math.sin(i*2*Math.PI/n)]),0,h,cor,topo,Math.min(.03,h*.4));
export const certificadosPilha=()=>juntar([placa(1.35,.98,.07,'#d9c9a3','#fff6df',.01,.02),-.06,0,.04,.32],[placa(1.35,.98,.07,'#d9c9a3','#fffaf0',.01,.02),.05,.07,0,-.12],[placa(1.35,.98,.07,'#d9c9a3','#fffdf6',.01,.02),0,.14,0,.08],
 ...[-.27,-.12,.03].map((z,i)=>[placa([.62,.92,.78][i],.05,.012,'#5b6a6e','#5b6a6e',0,.01),-.06,.21,z,.08]),[disco(.17,.06,'#8d2114','#c5372c'),.38,.21,.24]);
export const interroga=()=>{const pts=[];for(let i=0;i<=9;i++){const a=Math.PI*(1.08-i*.155);pts.push([.13*Math.cos(a),-.09-.13*Math.sin(a)]);}pts.push([.0,.06],[0,.1]);
 return juntar([disco(.4,.05,'#d79a1c','#f1b32a')],...pts.slice(1).map((p,i)=>{const q=pts[i],l=Math.hypot(p[0]-q[0],p[1]-q[1])+.045;return [placa(l,.07,.03,'#10272f','#10272f',0,.01),(p[0]+q[0])/2,.05,(p[1]+q[1])/2,Math.atan2(-(p[1]-q[1]),p[0]-q[0])];}),[disco(.048,.03,'#10272f','#10272f',14),0,.05,.21]);};
export function placa(l,p,h,cor,topo,ch=.05,r=.12){ // caixa de cantos cortados
 const x=l/2,z=p/2;return prisma([[-x+r,-z],[x-r,-z],[x,-z+r],[x,z-r],[x-r,z],[-x+r,z],[-x,z-r],[-x,-z+r]],0,h,cor,topo,ch);
}

// ---------- cena ----------
const VS=`#version 300 es
in vec3 p,n,c;uniform mat4 M,VP,LP;out vec3 vc,vn;out vec4 ls;
void main(){vec4 w=M*vec4(p,1.);vc=c;vn=mat3(M)*n;ls=LP*w;gl_Position=VP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vc,vn;in vec4 ls;uniform sampler2DShadow S;uniform vec3 olho,tinta,fundo;uniform vec3 ceu;uniform float mist,luz,chao,tex;out vec4 cor;
void main(){
 vec3 u=ls.xyz*.5+.5;float s=0.;
 if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=1.-texture(S,vec3(u.xy+vec2(x,y)*tex*1.5,u.z-.0022));
 s/=9.;
 if(chao>.5){cor=vec4(fundo*(1.-.36*s),1.);return;}
 vec3 n=normalize(vn),l=normalize(vec3(-.345,.785,.515));if(dot(n,olho)<0.)n=-n;
 vec3 b=mix(vc,tinta,mist*step(.92,n.y));
 float k=max(dot(n,l),0.)*(1.-.66*s),h=.5+.5*n.y,f=max(dot(n,normalize(vec3(.8,.48,-.5))),0.);
 float e=pow(max(dot(n,normalize(l+olho)),0.),18.)*(1.-s);
 cor=vec4((b*(.55+.14*h+.36*k+.10*f)+vec3(.065)*e+.012*h)*ceu+b*luz,1.);
}`;
const VSS=`#version 300 es
in vec3 p;uniform mat4 M,LP;void main(){gl_Position=LP*M*vec4(p,1.);}`;
const FSS=`#version 300 es
precision mediump float;void main(){}`;

export class Cena{
 constructor(canvas,{fundo='#a9cddb',yaw=.45,pitch=.7}={}){
  this.canvas=canvas;this.objetos=[];this.anims=new Set();this.fundo=hex(fundo);this.sujo=true;this.pausada=false;this.ceu=[1,1,1];this.nitidez=1;this.ritmo=[];
  this.cam={x:0,y:0,z:0,zoom:60,yaw,pitch,ox:0,oy:0};
  const gl=this.gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
  if(!gl)throw Error('sem WebGL');
  this.preparar();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.perdida=true;this.aoPerder?.(true);});
  canvas.addEventListener('webglcontextrestored',()=>{this.perdida=false;this.preparar();this.aoPerder?.(false);this.objetos.forEach(o=>{o.vao=null;});this.sujo=true;});
  new ResizeObserver(()=>this.medir()).observe(canvas);this.medir();
  // um erro em um quadro não pode parar os próximos: o próximo quadro é pedido antes de tudo
  let antes=0;const passo=t=>{
   requestAnimationFrame(passo);
   const real=t-antes,dt=Math.min(50,real);antes=t;
   if(this.pausada||this.perdida||document.hidden)return;
   for(const a of [...this.anims])try{a(t,dt);}catch(e){this.anims.delete(a);console.error(e);}
   try{this.quadro?.(t,dt);if(this.sujo){this.sujo=false;this.desenhar();this.folego(real);}}catch(e){console.error(e);}
  };requestAnimationFrame(passo);
 }
 folego(ms){ // aparelho lento: baixa a nitidez em vez de engasgar
  if(ms>250||this.nitidez<=.55)return;this.ritmo.push(ms);if(this.ritmo.length<45)return;
  const m=[...this.ritmo].sort((a,b)=>a-b)[22];this.ritmo=[];if(m>34){this.nitidez*=.78;this.medir();}
 }
 preparar(){
  const gl=this.gl,faz=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x);}
   ['p','n','c'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const u={};for(let i=0,k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<k;i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n);}return {p,u};};
  this.prog=faz(VS,FS);this.progS=faz(VSS,FSS);
  const T=this.T=matchMedia('(pointer:coarse)').matches?1024:2048;
  this.sombra=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.sombra);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,T,T,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  this.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.sombra,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  this.vaos=new Map();this.piso=this.vao(new Float32Array([-60,0,-60,60,0,-60,60,0,60,-60,0,-60,60,0,60,-60,0,60].flatMap((v,i,a)=>i%3?[]:[a[i],a[i+1],a[i+2],0,1,0,1,1,1])));
 }
 vao(dados){
  if(this.vaos.has(dados))return this.vaos.get(dados);
  const gl=this.gl,v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,dados,gl.STATIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i);}
  const r={v,b,n:dados.length/9};this.vaos.set(dados,r);return r;
 }
 medir(){
  const c=this.canvas,d=Math.min(devicePixelRatio||1,2)*this.nitidez,w=Math.max(1,c.clientWidth),h=Math.max(1,c.clientHeight);
  this.w=w;this.h=h;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}
  this.sujo=true;this.aoMedir?.();
 }
 obj(dados,o={}){const r={dados,x:0,y:0,z:0,ry:0,q:null,s:1,sy:1,tinta:[1,1,1],mist:0,luz:0,ver:true,...o};this.objetos.push(r);this.sujo=true;return r;}
 soltarMalha(d){const v=this.vaos.get(d);if(v&&!this.objetos.some(q=>q.dados===d)){this.gl.deleteVertexArray(v.v);this.gl.deleteBuffer(v.b);this.vaos.delete(d);}}
 tirar(o){const i=this.objetos.indexOf(o);if(i>=0)this.objetos.splice(i,1);this.sujo=true;if(o)this.soltarMalha(o.dados);}
 eixos(){const {yaw,pitch}=this.cam,a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);return [[a,0,-b],[-b*d,c,-a*d],[b*c,d,a*c]];}
 projetar([x,y,z]){ // mundo -> pixels CSS
  const [r,u]=this.eixos(),c=this.cam,dx=x-c.x,dy=y-c.y,dz=z-c.z;
  return [this.w/2+c.ox+(r[0]*dx+r[2]*dz)*c.zoom,this.h/2+c.oy-(u[0]*dx+u[1]*dy+u[2]*dz)*c.zoom];
 }
 chao(px,py,y=0){ // pixels CSS -> ponto no plano y
  const [r,u]=this.eixos(),c=this.cam,A=(px-this.w/2-c.ox)/c.zoom,B=-(py-this.h/2-c.oy)/c.zoom-u[1]*(y-c.y),det=r[0]*u[2]-r[2]*u[0];
  return [c.x+(A*u[2]-r[2]*B)/det,c.z+(r[0]*B-A*u[0])/det];
 }
 matriz(o){
  const [x,y,z,w]=o.q||[0,Math.sin(o.ry/2),0,Math.cos(o.ry/2)],h=o.s/Math.sqrt(o.sy),v=o.s*o.sy;
  return new Float32Array([(1-2*(y*y+z*z))*h,2*(x*y+z*w)*h,2*(x*z-y*w)*h,0,2*(x*y-z*w)*v,(1-2*(x*x+z*z))*v,2*(y*z+x*w)*v,0,2*(x*z+y*w)*h,2*(y*z-x*w)*h,(1-2*(x*x+y*y))*h,0,o.x,o.y,o.z,1]);
 }
 desenhar(){
  const gl=this.gl,c=this.cam,[r,u,f]=this.eixos(),W=this.w/2/c.zoom,H=this.h/2/c.zoom,D=60;
  const p=(v)=>v[0]*c.x+v[1]*c.y+v[2]*c.z,ox=c.ox*2/this.w,oy=-c.oy*2/this.h;
  const VP=new Float32Array([r[0]/W,u[0]/H,-f[0]/D,0,r[1]/W,u[1]/H,-f[1]/D,0,r[2]/W,u[2]/H,-f[2]/D,0,-p(r)/W+ox,-p(u)/H+oy,p(f)/D,1]);
  // luz: mesma direção do visor, cobrindo o que a câmera vê
  const lr=[.83,0,.557],lu=[.437,.62,-.652],lf=[-.345,.785,.515],[mx,mz]=this.chao(this.w/2,this.h/2),R=Math.min(26,Math.hypot(W,H/Math.max(.35,Math.sin(c.pitch)))+2.2),g=2*R/this.T;
  const q=v=>v[0]*mx+v[2]*mz,sx=Math.round(q(lr)/g)*g,sy=Math.round(q(lu)/g)*g;
  const LP=new Float32Array([lr[0]/R,lu[0]/R,-lf[0]/50,0,lr[1]/R,lu[1]/R,-lf[1]/50,0,lr[2]/R,lu[2]/R,-lf[2]/50,0,-sx/R,-sy/R,q(lf)/50,1]);
  const vis=this.objetos.filter(o=>o.ver&&o.dados&&o.s>.001),ms=vis.map(o=>this.matriz(o));
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.viewport(0,0,this.T,this.T);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);gl.useProgram(this.progS.p);gl.uniformMatrix4fv(this.progS.u.LP,false,LP);
  vis.forEach((o,i)=>{const v=this.vao(o.dados);gl.bindVertexArray(v.v);gl.uniformMatrix4fv(this.progS.u.M,false,ms[i]);gl.drawArrays(gl.TRIANGLES,0,v.n);});
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.clearColor(...this.fundo,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const U=this.prog.u;gl.useProgram(this.prog.p);gl.bindTexture(gl.TEXTURE_2D,this.sombra);gl.uniform1i(U.S,0);gl.uniform1f(U.tex,1/this.T);
  gl.uniformMatrix4fv(U.VP,false,VP);gl.uniformMatrix4fv(U.LP,false,LP);gl.uniform3fv(U.olho,f);gl.uniform3fv(U.fundo,this.fundo);gl.uniform3fv(U.ceu,this.ceu);
  gl.uniform1f(U.chao,1);gl.uniformMatrix4fv(U.M,false,new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,mx,0,mz,1]));gl.bindVertexArray(this.piso.v);gl.drawArrays(gl.TRIANGLES,0,6);gl.uniform1f(U.chao,0);
  vis.forEach((o,i)=>{const v=this.vao(o.dados);gl.bindVertexArray(v.v);gl.uniformMatrix4fv(U.M,false,ms[i]);gl.uniform3fv(U.tinta,o.tinta);gl.uniform1f(U.mist,o.mist);gl.uniform1f(U.luz,o.luz);gl.drawArrays(gl.TRIANGLES,0,v.n);});
  this.depois?.();
 }
 // anima t de 0 a 1; com movimento reduzido vai direto ao fim
 animar(ms,fn,curva=t=>t){
  if(calmo.matches||ms<=0){fn(1);this.sujo=true;return Promise.resolve();}
  return new Promise(ok=>{let i=null;const a=t=>{i??=t;const k=Math.min(1,(t-i)/ms);fn(curva(k),k);this.sujo=true;if(k>=1){this.anims.delete(a);ok();}};this.anims.add(a);});
 }
}
export const sai=t=>1-(1-t)**3, vaivem=t=>t<.5?4*t**3:1-(-2*t+2)**3/2, mola=t=>1+2.2*(t-1)**3+1.2*(t-1)**2;
export {lim};
