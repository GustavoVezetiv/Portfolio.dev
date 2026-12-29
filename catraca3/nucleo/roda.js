// A catraca: sete rodas cilíndricas com oito faces. Cada roda é uma letra; juntas, dizem onde você está.
import {calmo} from './motor.js';
import {tique,encaixe} from './som.js';
export class Catraca{
 constructor(el,{palavras,rotulos,aoGirar,aoParar,aoTocar}){
  Object.assign(this,{el,palavras,rotulos,aoGirar,aoParar,aoTocar});
  this.n=palavras.length;this.passo=360/this.n;this.alvo=0;this.livre=0;this.puxada=3;this.atual=0;
  el.classList.add('catraca');el.tabIndex=0;el.setAttribute('role','slider');el.setAttribute('aria-orientation','vertical');el.setAttribute('aria-valuemin','1');el.setAttribute('aria-valuemax',this.n);
  this.rodas=Array.from({length:7},(_,i)=>{
   const r=document.createElement('span');r.className='roda';r.setAttribute('aria-hidden','true');
   const c=document.createElement('span');c.className='cil';
   const faces=palavras.map((p,k)=>{const f=document.createElement('span');f.className='face';f.textContent=p[i]===' '?'\u00a0':p[i];c.append(f);return f;});
   r.append(c);el.append(r);return {r,c,faces,a:0,v:0};
  });
  new ResizeObserver(()=>this.medir()).observe(el);this.medir();
  this.gestos();this.dizer();
  let antes=performance.now();const q=t=>{requestAnimationFrame(q);const real=Math.max(0,t-antes),dt=Math.min(48,real)/1000;antes=t;try{this.quadro(dt,Math.min(250,real));}catch(e){console.error(e);}};requestAnimationFrame(q);
 }
 medir(){
  const H=this.H=this.rodas[0].r.clientHeight*.62||100,R=this.R=H/2/Math.tan(Math.PI/this.n);
  this.el.style.setProperty('--h',H+'px');this.el.style.setProperty('--letra',Math.min(H*.9,this.rodas[0].r.clientWidth*1.46)+'px');
  this.rodas.forEach(o=>o.faces.forEach((f,k)=>{f.style.transform='rotateX('+(-k*this.passo)+'deg) translateZ('+R+'px)';}));
  this.pintar(true);
 }
 mod(i){return ((Math.round(i)%this.n)+this.n)%this.n;}
 pintar(tudo){
  for(const o of this.rodas){
   if(!tudo&&o.pintado===o.a)continue;o.pintado=o.a;
   o.c.style.transform='translateZ('+(-this.R)+'px) rotateX('+(o.a*this.passo)+'deg)';
   o.faces.forEach((f,k)=>{let d=Math.abs(((o.a-k)%this.n+this.n)%this.n);d=Math.min(d,this.n-d);f.style.opacity=d<1?1-.72*d:d<2?.28-.2*(d-1):0;f.style.visibility=d>1.9?'hidden':'visible';});
  }
 }
 quadro(dt,real=dt*1000){
  let base=this.arrasto?this.livre:this.alvo,mexe=false;
  if(this.passeio){const p=this.passeio;p.t+=real;const k=calmo.matches?1:Math.min(1,p.t/p.ms),r=.09,e=p.embala?Math.expm1(p.embala*k)/Math.expm1(p.embala):k<r?k*k/(2*r*(1-r)):k>1-r?1-(1-k)**2/(2*r*(1-r)):(k-r/2)/(1-r);base=p.de+(this.alvo-p.de)*e;mexe=true;if(k>=1){const f=p.fim;this.passeio=null;f?.();}}
  this.rodas.forEach((o,i)=>{
   if(this.arrasto&&i===this.puxada){o.v=0;o.a=this.livre;return;}
   if(calmo.matches||!Number.isFinite(o.a)||!Number.isFinite(o.v)){o.a=base;o.v=0;return;}
   const d=Math.abs(i-this.puxada),k=104-d*11,c=13.2-d*.8,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;
   for(let j=0;j<n;j++){o.v+=((base-o.a)*k-o.v*c)*h;o.a+=o.v*h;}
   if(Math.abs(base-o.a)<.0008&&Math.abs(o.v)<.006){o.a=base;o.v=0;}else mexe=true;
  });
  const m=this.mod(this.rodas[this.puxada].a);if(m!==this.face){if(this.face!==undefined)tique();this.face=m;}
  this.pintar();
  if(!mexe&&!this.arrasto&&this.girando){this.girando=false;encaixe();this.aoParar?.(this.atual);}
 }
 dizer(){this.el.setAttribute('aria-valuenow',this.atual+1);this.el.setAttribute('aria-valuetext',this.rotulos[this.atual]);}
 ir(i,de=3,avisar=true){ // caminho mais curto até a face i
  const d=((i-this.alvo)%this.n+this.n)%this.n,v=d>this.n/2?d-this.n:d;if(Math.abs(v)>1)this.passear(v,520);else this.girar(v,de,avisar);
 }
 // passa por várias faces em velocidade constante, para dar tempo de ver o caminho
 // embalar: sai devagar e acelera até chegar (a volta dos dados)
 embalar(d){const n=Math.abs(d);this.passear(d,0,true);if(this.passeio)Object.assign(this.passeio,{ms:1400+190*n,embala:Math.min(3.4,1+.24*n)});}
 passear(d,ms=900,tarde=false){ // tarde: só avisa quando chega
  if(!d||this.arrasto)return;this.desistir();this.puxada=3;const de=this.rodas[3].a;this.alvo=Math.round(this.alvo)+d;this.passeio={de,t:0,ms:ms*Math.abs(d)+260,tarde,fim:tarde?()=>this.aoGirar?.(this.atual,d):null};this.mudou(d,!tarde);
 }
 desistir(){const p=this.passeio;if(!p)return;this.passeio=null;this.alvo=Math.round(this.rodas[3].a);const i=this.mod(this.alvo);if(p.tarde||i!==this.atual)this.dever=true;this.atual=i;}
 girar(d,de=3,avisar=true){
  if(!d&&!this.arrasto){return;}this.desistir();
  this.puxada=de;this.alvo=Math.round(this.alvo)+d;this.mudou(d,avisar);
 }
 mudou(d,avisar=true){this.girando=true;const a=this.atual;this.atual=this.mod(this.alvo);this.dizer();if(avisar&&(this.dever||a!==this.atual)){this.dever=false;this.aoGirar?.(this.atual,d);}}
 // arrasto livre: serve para a própria catraca e para quem quiser girá-la por fora (a cena 3D)
 pegar(roda=3){this.desistir();this.puxada=roda;this.livre=this.rodas[roda].a;this.arrasto={a:this.livre,v:0,t:performance.now(),d:0,de:Math.round(this.alvo)};this.el.classList.add('pega');}
 levar(d){ // d em faces, desde o começo do arrasto
  const g=this.arrasto;if(!g||!Number.isFinite(d))return;const t=performance.now(),dt=Math.max(4,t-g.t);g.v=.7*g.v+.3*(d-g.d)/dt;g.d=d;g.t=t;this.livre=g.a+d;
 }
 soltar(vale=true){
  const g=this.arrasto;if(!g)return;this.arrasto=null;this.el.classList.remove('pega');
  if(!vale){this.alvo=g.de;this.girando=true;if(this.dever)this.mudou(0);return;}
 const parado=performance.now()-g.t>90,rapido=!parado&&Math.abs(g.v)>.0011?Math.sign(g.v):0,perto=Math.round(this.livre); // um peteleco anda uma ilha, nunca várias; tremida não anda nenhuma
  const fim=rapido&&Math.abs(this.livre-g.a)>.2&&perto===g.de?g.de+rapido:perto,d=fim-g.de;this.alvo=fim;this.mudou(d);
 }
 gestos(){
  const el=this.el;let ac=0,quando=0,dedo=null;
  el.addEventListener('pointerdown',e=>{
   if(e.button)return;if(dedo!==null)larga(null,false); // soltura anterior se perdeu: recomeça em vez de travar
   const i=this.rodas.findIndex(o=>e.clientX<=o.r.getBoundingClientRect().right);
   try{el.setPointerCapture(e.pointerId);}catch{}dedo={id:e.pointerId,y:e.clientY,longe:0};this.pegar(i<0?6:i);
  });
  const larga=(e,vale=true)=>{
   if(!dedo||e&&e.pointerId!==dedo.id)return;const g=dedo;dedo=null;
   if(vale&&g.longe<9&&e?.type==='pointerup'){ // toque: em cima volta, embaixo avança, no meio abre
    this.soltar(false);const b=el.getBoundingClientRect(),y=(e.clientY-b.top)/b.height,m=b.height<130?.34:.24;
    if(y<m)this.girar(-1,this.puxada);else if(y>1-m)this.girar(1,this.puxada);else this.aoTocar?.(this.atual);return;
   }
   this.soltar(vale);
  };
  addEventListener('pointermove',e=>{
   if(dedo?.id!==e.pointerId)return;if(e.pointerType==='mouse'&&!(e.buttons&1))return larga(e);
   dedo.longe=Math.max(dedo.longe,Math.abs(e.clientY-dedo.y));const dy=dedo.y-e.clientY;this.levar(Math.sign(dy)*Math.max(0,Math.abs(dy)-6)/Math.max(130,this.H*1.3));
  });
  addEventListener('pointerup',e=>larga(e));addEventListener('pointercancel',e=>larga(e));el.addEventListener('lostpointercapture',e=>larga(e));
  addEventListener('blur',()=>larga(null));document.addEventListener('visibilitychange',()=>{if(document.hidden)larga(null);});
  // um gesto de rolagem anda uma ilha; o embalo do touchpad não conta. Quem continua rolando anda outra a cada 0,7 s
  let andou=false,quandoAndou=0,pico=0;
  this.rolar=e=>{
   e.preventDefault();const t=e.timeStamp,v=(Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode===1?30:1);
   if(t-quando>190){ac=0;andou=false;pico=0;}quando=t;ac+=v;pico=Math.max(pico*.97,Math.abs(v));
   if(!andou?Math.abs(ac)>=36:t-quandoAndou>700&&Math.abs(v)>=pico*.85&&Math.abs(v)>30){andou=true;quandoAndou=t;ac=0;if(!this.passeio)this.girar(Math.sign(v),3);}
  };
  el.addEventListener('wheel',this.rolar,{passive:false});
  el.addEventListener('keydown',e=>{
   const d={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];
   if(d){e.preventDefault();this.girar(d);}else if(e.key==='Home'){e.preventDefault();this.ir(0);}else if(e.key==='End'){e.preventDefault();this.ir(this.n-1);}
   else if(e.key==='Enter'||e.key===' '){e.preventDefault();this.aoTocar?.(this.atual);}
  });
 }
}
