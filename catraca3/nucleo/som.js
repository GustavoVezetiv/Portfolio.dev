// Sons curtos e o tema do Lado G, tocados pelo próprio navegador (sem arquivo de áudio).
let ctx,ligado=true,timer,nota=0;const ouvintes=new Set();
try{ligado=localStorage.getItem('catraca.som')!=='0';}catch{}
function ac(){if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return null;if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(A)ctx=new A();}if(ctx?.state==='suspended')ctx.resume().catch(()=>{});return ctx;}
function bip(f,d,v,tipo='triangle',q=0,fim){
 const c=ligado&&ac();if(!c||c.state==='closed')return;const t=c.currentTime+q,o=c.createOscillator(),g=c.createGain();
 o.type=tipo;o.frequency.setValueAtTime(f,t);if(fim)o.frequency.exponentialRampToValueAtTime(fim,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02);
}
export const passo=(k=0)=>bip(300+k*18,.09,.09,'triangle',0,150);
export const tique=()=>bip(1250,.025,.035,'square',0,700);
export const encaixe=()=>{bip(190,.12,.12,'triangle',0,95);bip(900,.03,.03,'square');};
export const batida=v=>bip(210,.07,.13*v,'triangle',0,90);
export const chegou=()=>[392,493.88,587.33].forEach((f,i)=>bip(f,.22,.05,'triangle',i*.075));
export const papel=()=>{chiado(0,.16,.07);chiado(.09,.12,.04);};
export const brilho=()=>[880,1174.66,1567.98].forEach((f,i)=>bip(f,.35,.03,'sine',i*.06));
export const erro=()=>bip(170,.2,.09,'sawtooth',0,90);
const tema=[220,329.63,392,293.66,246.94,329.63,440,293.66],grave=[110,110,98,98,123.47,123.47,110,98],voz=[0,440,0,392,0,440,0,369.99];
// o tema é o do disco; batida, baixo e voz entram por cima quando a pessoa liga
export const camadas={tema:true,batida:false,baixo:false,voz:false};
const pulsos=new Set();export const aoPulso=f=>{pulsos.add(f);return()=>pulsos.delete(f);};
export function camada(n,v=!camadas[n]){camadas[n]=v;if(v&&!timer)ladoG(true);else ouvintes.forEach(f=>f());return v;}
function chiado(q=0,d=.05,v=.05){const c=ligado&&ac();if(!c)return;const n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n)**2;
 const o=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type='highpass';f.frequency.value=5200;g.gain.value=v;o.buffer=b;o.connect(f).connect(g).connect(c.destination);o.start(c.currentTime+q);}
function compasso(){
 const i=nota++%8;if(camadas.tema)bip(tema[i],.62,.05);
 if(camadas.batida){if(i%2===0)bip(130,.16,.2,'sine',0,46);else chiado(0,.09,.09);chiado(.3125,.035,.04);}
 if(camadas.baixo){bip(grave[i],.3,.085,'triangle');if(i%4===3)bip(grave[i]*1.5,.18,.06,'triangle',.3125);}
 if(camadas.voz&&voz[i]){bip(voz[i],.55,.03,'sine',.02);bip(voz[i]*1.25,.5,.014,'sine',.05);}
 pulsos.forEach(f=>f(i));
}
export function ladoG(v=!timer){
 if(v&&!timer){if(!ligado)somLigado(true);const t=()=>{if(!document.hidden)compasso();};t();timer=setInterval(t,625);}
 else if(!v&&timer){clearInterval(timer);timer=null;}
 ouvintes.forEach(f=>f());return Boolean(timer);
}
export const tocando=()=>Boolean(timer);
export function somLigado(v){if(v!==undefined){ligado=v;try{localStorage.setItem('catraca.som',v?'1':'0');}catch{}if(!v)ladoG(false);ouvintes.forEach(f=>f());}return ligado;}
export const aoMudarSom=f=>{ouvintes.add(f);f();return()=>ouvintes.delete(f);};
