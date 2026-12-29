import {Catraca} from './nucleo/roda.js';
import {Cena,malhas,placa,prisma,disco,hex,tingir,juntar,certificadosPilha,mola,sai,lim,calmo,giro,vezes} from './nucleo/motor.js';
import {dadoCom,d20,d20Com} from './nucleo/faces.js';
import {projetos,projeto as dados,frases,contato} from './nucleo/conteudo.js';
import {mostrar,sis} from './nucleo/paineis.js';
import {passo,batida,brilho,papel,encaixe,somLigado,aoMudarSom,tocando,ladoG,camada,camadas,aoPulso} from './nucleo/som.js';
const $=s=>document.querySelector(s),carta=$('#carta'),corpo=$('#carta .conteudo'),dica=$('#dica'),fala=$('#fala'),atalhos=$('#coisas');
// palavra, seção, rótulo, cor do mar, cor da ilha, raio
const ilhas=[
 ['VEZETIV','inicio','Início','#e6dfcf','#ffffff',3],
 ['GUSTAVO','gustavo','Quem sou eu','#dfd8c7','#f3efe4',3],
 ['PROJETO','projetos','Projetos','#e3dbc8','#f1e2c0',4.4],
 ['OFICINA','oficina','Oficina','#d9d1bf','#35594a',3.45],
 ['ENSINAR','ensinar','Aulas','#e0d9c9','#8fa5bd',3.5],
 ['ESTUDOS','estudos','Certificados','#dbd3c3','#a392ad',3],
 ['ESCUTAR','escutar','Lado G','#2b2f33','#14171a',3],
 ['CONTATO','contato','Conversa','#e3dbc8','#d3a95c',3]
];
const N=ilhas.length,volta=2*Math.PI/N,R=12.5,madeira='#d9a86c',alto=.42,estreito=matchMedia('(max-width:820px)');
const mares=ilhas.map(i=>hex(i[3])),marDaNoite='#1a1d21';
const pes=[[0,2],[1.55,2],[0,3.25],[1.75,2.55],[0,2.5],[.35,2.05],[.1,2.05],[0,2]];
// ponto do mundo a partir da ilha i: u para a direita, v para a frente de quem olha
const ang=i=>i*volta,ponto=(i,u,v)=>{const a=ang(i),s=Math.sin(a),c=Math.cos(a);return [s*(R+v)+c*u,c*(R+v)-s*u];};
let cena,peao,rover,vinil,noite=0,mexeu=0,ultimoToque=performance.now();
export const coisas=[]; // tudo o que responde ao toque

const roda=new Catraca($('#roda'),{palavras:ilhas.map(i=>i[0]),rotulos:ilhas.map(i=>i[2]),aoGirar:chegar,aoTocar:i=>{if(!i)roda.girar(1);else carta.focus({preventScroll:true});}});
try{cena=new Cena($('#cena'),{fundo:ilhas[0][3],yaw:0,pitch:.66});}catch{$('#cena').hidden=true;const a=$('#aviso');a.querySelector('p').textContent='Este navegador não mostra o 3D. A catraca e os textos funcionam. Para ver tudo, abra em outro navegador.';a.querySelector('button').remove();a.hidden=false;}
export {cena,roda};

function chegar(i){
 const nome=ilhas[i][1];document.body.classList.toggle('inicio',nome==='inicio');corDoTopo();
 levantar(null);calar();fecharTemplo();dica.style.opacity=0;conteudo(nome);listarCoisas();ultimoToque=performance.now();
 try{history.replaceState(null,'',nome==='inicio'?location.pathname+location.search:'#'+nome);}catch{}
}
const luz=h=>hex(h).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((t,v,i)=>t+v*[.2126,.7152,.0722][i],0);
const contraste=(a,b)=>{const [x,y]=[luz(a),luz(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05);};
const corDoTopo=()=>{
 const m=noite>.5?marDaNoite:ilhas[roda.atual][3],escuro=contraste('#f4f6f2',m)>contraste('#10272f',m),a=escuro?'#ffb797':'#8f2212';
 document.querySelector('meta[name=theme-color]').content=m;document.body.classList.toggle('mar-escuro',escuro);document.body.style.setProperty('--acento',contraste(a,m)>=4.5?a:'currentColor');
};
let fraseAnterior;const outraFrase=()=>fraseAnterior=sorteio(frases.filter(x=>x!==fraseAnterior));
function conteudo(nome){
 carta.scrollTop=0;
 if(nome==='inicio'){mostrar(corpo,'');return;}
 mostrar(corpo,nome,{aoProjeto:id=>{if(roda.atual!==2)roda.ir(2);projeto(id);},aoIr:n=>roda.ir(ilhas.findIndex(i=>i[1]===n)),aoAula:id=>levantar(coisas.find(c=>c.aula===id)),aoEnviar:mandarCarta});
 corpo.classList.remove('entra');void corpo.offsetWidth;corpo.classList.add('entra');
}
function projeto(id){
 conteudo(id);const b=document.createElement('button');b.type='button';b.className='botao leve volta';b.textContent='Todos os projetos';b.onclick=()=>{levantar(null);conteudo('projetos');};corpo.prepend(b);levantar(coisas.find(c=>c.projeto===id));
}

// ---------- balão de fala ----------
let falando=null,relogio;
function dizer(c,texto,acoes=[],ms=7000){
 fala.replaceChildren();if(texto&&texto.numero!==undefined){const n=document.createElement('strong');n.textContent=texto.numero;fala.append(n);texto=texto.frase;}if(texto){const p=document.createElement('p');p.textContent=texto;fala.append(p);}
 for(const [t,f] of acoes){const b=document.createElement(typeof f==='string'?'a':'button');b.className='botao';b.textContent=t;if(typeof f==='string'){b.href=f;b.target='_blank';b.rel='noopener';}else{b.type='button';b.onclick=()=>{calar();f();};}fala.append(b);}
 falando=c;fala.classList.add('viva');clearTimeout(relogio);relogio=setTimeout(calar,ms);
}
function calar(){falando=null;clearTimeout(relogio);fala.classList.remove('viva');}

// ---------- mundo ----------
const oito=r=>Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return [r*Math.cos(a),r*Math.sin(a)];});
const caixa=g=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<g.length;i+=9)for(let k=0;k<3;k++){a[k]=Math.min(a[k],g[i+k]);b[k]=Math.max(b[k],g[i+k]);}return [a,b];};
function centrar(g){const [a,b]=caixa(g),m=(a[1]+b[1])/2,o=new Float32Array(g);for(let i=1;i<o.length;i+=9)o[i]-=m;return o;}
function assento(g,q,s){let m=0;const [x,y,z,w]=q;for(let i=0;i<g.length;i+=9)m=Math.min(m,2*(x*y+z*w)*g[i]+(1-2*(x*x+z*z))*g[i+1]+2*(y*z-x*w)*g[i+2]);return -m*s;}
// põe um objeto na ilha; se tiver ação, ele passa a responder ao toque
function poe(i,g,u,v,s,ry=0,nome,acao,extra={}){
 const [x,z]=ponto(i,u,v),o=cena.obj(g,{x,z,y:alto,s:0,ry:ang(i)+ry}),[a,b]=caixa(g),c={i,u,v,s,ry:ang(i)+ry,o,nome,acao,base:alto,h:b[1]*s,r:Math.hypot(Math.max(-a[0],b[0]),Math.max(-a[2],b[2]))*s,...extra};
 cena.animar(460,k=>{o.s=s*mola(k);});if(nome){coisas.push(c);if(i===roda.atual)listarCoisas();}return c;
}
const pulo=(c,alt=.7,ms=520)=>{if(c.pulando)return Promise.resolve();c.pulando=true;return cena.animar(ms,k=>{c.o.y=c.base+4*alt*k*(1-k);c.o.sy=1+.1*Math.sin(Math.PI*k);}).then(()=>{c.pulando=false;c.o.y=c.base;c.o.sy=1;});};
const comPulo=(c,f)=>{encaixe();pulo(c);f?.();};

async function mundo(){
 const pedraMalha=prisma(oito(.56),0,.24,madeira,'#efdcb6',.05);
 ilhas.forEach((il,i)=>{const [x,z]=ponto(i,0,0);cena.obj(prisma(oito(il[5]),0,alto,madeira,il[4],.08),{x,z,ry:ang(i)});
  for(let k=1;k<4;k++){const [a,b]=pedra(i,k);cena.obj(pedraMalha,{x:a,z:b,ry:ang(i+k/4)});}});
 const m=await malhas('pecas');
 peao=cena.obj(tingir(m.meeple,'#c8371f'),{s:1.25});
 inicio(m);
 // Gustavo
 poe(1,tingir(m.meeple,'#2b6b57'),0,-1.05,1.75,-.05,'Gustavo',c=>comPulo(c,()=>dizer(c,outraFrase())));
 poe(1,m.placa,0,.4,1,0,'Placa de mesa',c=>comPulo(c,()=>dizer(c,'Gustavo, desenvolvedor e professor.',[['Currículo em PDF',contato.cv]])));
 poe(1,m.azulejo,-1.95,-.7,1.5,.2,'Jogo de mesa',c=>comPulo(c,()=>dizer(c,'Se der para juntar gente em volta de um tabuleiro, essa é minha primeira escolha.')));
 poe(1,m.caderno,1.95,-.75,1.15,-.15,'Fora da mesa',c=>comPulo(c,()=>dizer(c,'Fora da mesa, gosto de filmes, séries, música e livros. Quando dá pra sair da cidade, vou fazer uma trilha.')));
 // Aulas
 poe(4,m.caderno,-.1,-.35,1.1,.12,'Caderno de aula',c=>comPulo(c,()=>dizer(c,frases[2])));
 poe(4,m.cristal,1.6,1.05,1.15,.1,'IA na educação',()=>abrirAula('ia'),{aula:'ia'});
 // Certificados
 const pilha=certificadosPilha();for(const [u,v,s,r] of [[-1.25,-1.05,1.2,.12],[1.25,-.85,1.2,-.1],[-.95,.72,1,-.06]])poe(5,pilha,u,v,s,r,'Sortear um certificado',sortear);
 // Lado G
 const alterna=n=>c=>{encaixe();pulo(c,.5);camada(n);};
 vinil=poe(6,m.vinil,-.5,-.7,3.4,0,'Tocar o Lado G',c=>{encaixe();ladoG();pulo(c,.2,300);},{som:'tema'});
 const cd=centrar(m.dado);{const c=poe(6,cd,1.6,.6,1.1,.3,'Batida',alterna('batida'),{som:'batida'});c.base=c.o.y=alto+.32*1.1;c.h=.35;}
 poe(6,tingir(m.meeple,'#ffb797'),-1.8,1.05,1.15,.25,'Baixo',alterna('baixo'),{som:'baixo'});
 // Conversa
 poe(7,tingir(m.meeple,'#f7ecd2'),-1.6,-.25,1.45,.4,'Oi!',c=>comPulo(c,()=>dizer(c,outraFrase())));
 poe(7,tingir(m.meeple,'#3b4148'),-.1,-1.25,1.45,0,'E aí?',c=>comPulo(c,()=>dizer(c,frases[1],[['Escrever para mim',()=>corpo.escrever?.()]])));
 // projetos em três fileiras, viradas para quem olha
 const lugares=[...[-2,-1,0,1,2].map(k=>[k*1.33,-2.6]),...[-2.5,-1.5,-.5,.5,1.5,2.5].map(k=>[k*1.36,-.95]),...[-2.5,-1.5,-.5,.5,1.5,2.5].map(k=>[k*1.36,.72])];
 const extras=[
  ['rover',g=>{const c=poe(3,g,0,0,.1,0,'Rover: executar a sequência',()=>{const l=corpo.querySelector('.lab');l?.rodar();});c.movel=true;c.r=.5;c.h=.5;rover=c.o;desenharLabirinto(estado);
   poe(4,g,-2.3,-.6,.3,.15,'Robótica',()=>abrirAula('robotica'),{aula:'robotica'});}],
  ['editor',g=>poe(4,g,-1.2,-2.2,.4,.08,'Editor de documentos',()=>abrirAula('documentos'),{aula:'documentos'})],
  ['aevalis',g=>poe(4,g,2.3,-.6,.42,-.15,'Avaliação docente',()=>abrirAula('avaliacao'),{aula:'avaliacao'})],
  ['avaliacoes',g=>poe(4,g,1.1,-2.2,.46,-.08,'Avaliações',()=>abrirAula('provas'),{aula:'provas'})],
  ['planos',g=>poe(4,g,-1.6,1.15,.42,.14,'Planos de aula',()=>abrirAula('planos'),{aula:'planos'})],
  ['capture',g=>poe(6,g,1.75,-1.1,.5,-.2,'Voz',alterna('voz'),{som:'voz'})],
  ['autopost',g=>poe(7,g,1.6,-.2,.62,-.2,'Escrever para mim',c=>comPulo(c,()=>corpo.escrever?.()),{correio:true})]];
 const fila=[...extras,...projetos.map((p,k)=>[p.malha,g=>{const [,b]=caixa(g),x=Math.max(b[0],b[2]),s=Math.min(.6/x,1.15/b[1]),[u,v]=lugares[(k+11)%17];poe(2,g,u,v,s,.12,p.titulo,()=>projeto(p.id),{projeto:p.id,icone:p.icone});}])];
 const traz=async()=>{for(let f;f=fila.shift();)try{f[1]((await malhas(f[0]))[f[0]]);cena.sujo=true;}catch(e){console.error(e);}};
 traz();traz();traz();
}
const sorteio=l=>l[Math.floor(Math.random()*l.length)];

// ---------- início: d20, dados, cristal e templo ----------
let dadinhos=[],oD20,templo;
function inicio(m){
 const cd=centrar(m.dado),c20=centrar(m.d20);
 oD20=poe(0,c20,-1.55,-.55,1.2,0,'d20',()=>jogar([oD20],([n])=>dizer(oD20,{numero:n,frase:outraFrase()})));
 Object.assign(oD20,{g:c20,vinte:true,bola:.63*1.2});assentar(oD20,d20Com(20));
 const rola=()=>jogar(dadinhos,ns=>{const t=ns[0]+ns[1];dizer(dadinhos[0],{numero:t},[['Andar '+t+' ilhas',()=>roda.embalar(t)]]);});
 dadinhos=[[-.1,.25,5,.8,.3],[1.15,.95,3,.64,-.4]].map(([u,v,n,s,y])=>{const c=poe(0,cd,u,v,s,0,'Dados',rola,{g:cd,bola:.32*Math.sqrt(3)*s});assentar(c,dadoCom(n,y));return c;});
 poe(0,m.cristal,1.8,-.5,1,.1,'Cristal: dia e noite',c=>{brilho();pulo(c,1,900);mudarNoite(c);dizer(c,outraFrase());});
 // o templo é cortado em andares para poder abrir
 const cortes=[.115,.225,.335,.45,9],andares=cortes.map(()=>[]);for(let i=0;i<m.piramide.length;i+=27){const y=(m.piramide[i+1]+m.piramide[i+10]+m.piramide[i+19])/3;const k=cortes.findIndex(c=>y<=c+1e-3);for(let j=0;j<27;j++)andares[k].push(m.piramide[i+j]);}
 templo=poe(0,new Float32Array(andares[0]),.35,-1.6,1.3,.2,'Templo',abrirTemplo);templo.h=.95;templo.r=.75;
 templo.andares=andares.slice(1).map(a=>{const o=cena.obj(new Float32Array(a),{x:templo.o.x,z:templo.o.z,y:alto,s:0,ry:templo.ry});cena.animar(460,k=>{o.s=1.3*mola(k);});return o;});
}
function assentar(c,q){c.o.q=q;c.base=c.o.y=alto+assento(c.g,q,c.s);c.h=c.base-alto;}
// rolagem com colisão no plano: nada atravessa nada
let rolando=false;
function jogar(quem,fim){
 if(rolando)return;rolando=true;calar();
 const corpos=quem.map(c=>{const a=Math.random()*2*Math.PI,f=4.6+Math.random()*2;return {c,u:c.u,v:c.v,x:Math.cos(a)*f,y:Math.sin(a)*f,r:c.bola};});
 const fixos=coisas.filter(c=>c.i===0&&!quem.includes(c)).map(c=>({u:c.u,v:c.v,r:c.bola||c.r}));fixos.push({u:pes[0][0],v:pes[0][1],r:.66});
 const dt=1/120,T=150,trilho=corpos.map(()=>[]),todos=[...corpos,...fixos];
 const separa=()=>{let ok=true;for(const p of corpos){
   for(const q of todos){if(q===p)continue;const du=p.u-q.u,dv=p.v-q.v,l=Math.hypot(du,dv)||.001,s=p.r+q.r+.04-l;if(s<=0)continue;ok=false;const a=du/l,b=dv/l,m=q.c?.5:1;p.u+=a*s*m;p.v+=b*s*m;if(q.c){q.u-=a*s*m;q.v-=b*s*m;}const k=p.x*a+p.y*b;if(k<0){p.x-=1.7*k*a;p.y-=1.7*k*b;}}
   const l=Math.hypot(p.u,p.v),m=2.72-p.r;if(l>m){ok=false;const a=p.u/l,b=p.v/l;p.u=a*m;p.v=b*m;const k=p.x*a+p.y*b;if(k>0){p.x-=1.7*k*a;p.y-=1.7*k*b;}}
  }return ok;};
 for(let t=0;t<T;t++){for(const p of corpos){p.u+=p.x*dt;p.v+=p.y*dt;p.x*=.978;p.y*=.978;}for(let k=0;k<12&&!separa();k++);corpos.forEach((p,i)=>trilho[i].push([p.u,p.v]));}
 for(let k=0;k<400&&!separa();k++);corpos.forEach((p,i)=>trilho[i].push([p.u,p.v]));
 const jogo=corpos.map(({c})=>{const n=c.vinte?+sorteio(Object.keys(d20)):1+Math.floor(Math.random()*6),q=c.vinte?vezes(giro([0,1,0],(Math.random()-.5)*.5),d20Com(n)):dadoCom(n,(Math.random()-.5)*1.4),e=[.5+Math.random()*.4,.2,-.7+Math.random()*.4],l=Math.hypot(...e);return {n,q,e:e.map(x=>x/l),y0:c.base,y1:alto+assento(c.g,q,c.s)};});
 let quique=0;
 cena.animar(1350,k=>{const f=lim(k,0,1)*T,a=Math.floor(f),b=Math.min(T,a+1),w=f-a,resta=(1-sai(k));
  corpos.forEach(({c,r},i)=>{const j=jogo[i],A=trilho[i][a],B=trilho[i][b],[x,z]=ponto(0,A[0]+(B[0]-A[0])*w,A[1]+(B[1]-A[1])*w),p=k<.45?[k/.45,1.25]:k<.76?[(k-.45)/.31,.42]:[(k-.76)/.24,.1];
   c.o.x=x;c.o.z=z;c.o.q=k===1?j.q:vezes(giro(j.e,resta*Math.PI*5),j.q);c.o.y=Math.max(j.y0+(j.y1-j.y0)*k+p[1]*4*p[0]*(1-p[0]),alto+(k<1?assento(c.g,c.o.q,c.s):0));});
  const m=k<.45?0:k<.76?1:2;if(m!==quique){quique=m;batida(m===1?.9:.4);}
 }).then(()=>{corpos.forEach(({c,u,v},i)=>{c.u=u;c.v=v;assentar(c,jogo[i].q);[c.o.x,c.o.z]=ponto(0,u,v);});batida(.25);cena.sujo=true;rolando=false;fim(jogo.map(j=>j.n));});
}
function mudarNoite(c){
 const de=noite,ate=noite>.5?0:1;document.body.classList.toggle('noite',ate===1);
 cena.animar(1100,k=>{noite=de+(ate-de)*k;c.o.luz=noite*3.2;c.o.ry=c.ry+k*Math.PI*2;antes=null;},sai).then(()=>{noite=ate;c.o.ry=c.ry;corDoTopo();antes=null;});
}
let achado=null;
async function abrirTemplo(){
 if(templo.ocupado)return;if(templo.aberto)return fecharTemplo();templo.ocupado=true;encaixe();
 const p=sorteio(projetos),g=(await malhas(p.malha).catch(()=>null))?.[p.malha];if(!g||roda.atual!==0){templo.ocupado=false;return;}
 await cena.animar(800,k=>{templo.andares.forEach((o,j)=>{o.y=alto+.17*(j+1)*k;o.ry=templo.ry+(j%2?-1:1)*k*Math.PI/2;});},mola);
 const [,b]=caixa(g),s=Math.min(.62/Math.max(b[0],b[2]),.95/b[1]);achado=cena.obj(g,{x:templo.o.x,z:templo.o.z,y:alto+.72*1.3+.17*4+.12,ry:.1,s:0});const o=achado;cena.animar(420,k=>{o.s=s*mola(k);});brilho();
 templo.aberto=true;templo.ocupado=false;templo.h=2.6;dizer(templo,p.titulo,[['Ver o projeto',()=>{roda.ir(2);projeto(p.id);}]],9000);
}
function fecharTemplo(){
 if(!templo?.aberto)return;templo.aberto=false;templo.ocupado=true;const o=achado,s=o.s;achado=null;if(falando===templo)calar();
 cena.animar(220,k=>{o.s=s*(1-k);}).then(()=>{cena.tirar(o);return cena.animar(520,k=>{templo.andares.forEach((a,j)=>{a.y=alto+.17*(j+1)*(1-k);a.ry=templo.ry+(j%2?-1:1)*(1-k)*Math.PI/2;});},sai);}).then(()=>{templo.ocupado=false;templo.h=.95;});
}

// ---------- aulas, certificados, música e correio ----------
function abrirAula(id){encaixe();const d=corpo.querySelector('[data-a="'+id+'"]');if(!d)return;if(d.open)levantar(coisas.find(c=>c.aula===id));else d.open=true;setTimeout(()=>d.scrollIntoView({block:'nearest',behavior:calmo.matches?'auto':'smooth'}),60);}
const folha=placa(1.35,.98,.05,'#d9c9a3','#fffaf0',.01,.02);
function sortear(c){
 if(c.pulando||!corpo.sortear)return;papel();pulo(c,.25,420);const r=corpo.sortear(),o=cena.obj(folha,{x:c.o.x,z:c.o.z,y:c.base+c.h+.15,ry:c.ry,s:.8});
 cena.animar(1500,k=>{o.y=c.base+c.h+.15+1.7*sai(Math.min(1,k*1.6));o.ry=c.ry+Math.PI*2*sai(k);o.s=k<.8?.8:.8*(1-(k-.8)/.2);}).then(()=>cena.tirar(o));
 dizer(c,r.titulo,[['Abrir',r.link]],8000);
}
const haste=()=>juntar([disco(.13,.09,'#ffce56','#ffe39a',14)],[placa(.05,.05,.5,'#ffce56','#ffe39a',0,.01),.1,.05,0]);let nota3d;
aoPulso(i=>{
 if(!cena||calmo.matches||roda.atual!==6||document.hidden)return;
 for(const c of coisas)if(c.som&&c.som!=='tema'&&camadas[c.som]&&!c.pulando)pulo(c,c.som==='batida'?(i%2?.12:.4):.2,300);
 if(!vinil||!camadas.tema)return;nota3d??=haste();const a=i*Math.PI/4,o=cena.obj(nota3d,{x:vinil.o.x,z:vinil.o.z,y:alto+.35,s:.9,ry:ang(6)}),x=o.x,z=o.z;
 cena.animar(1500,k=>{o.x=x+Math.cos(a)*.5*k;o.z=z+Math.sin(a)*.5*k;o.y=alto+.35+2.3*k;o.s=.9*(k<.7?1:1-(k-.7)/.3);}).then(()=>cena.tirar(o));
});
function mandarCarta(){
 const c=coisas.find(q=>q.correio);if(!c||!cena)return;papel();const [x,z]=ponto(7,.2,1),o=cena.obj(folha,{x,z,y:alto+.1,s:.5,ry:ang(7)});
 cena.animar(1000,k=>{o.x=x+(c.o.x-x)*k;o.z=z+(c.o.z-z)*k;o.y=alto+.1+(c.h+.25)*k+1.4*4*k*(1-k);o.s=.5*(k<.8?1:1-(k-.8)/.2);}).then(()=>{cena.tirar(o);encaixe();pulo(c,.35);});
}

// ---------- labirinto da Oficina em 3D ----------
let paredes,mapaAtual,roverEm=null,estado={mapa:['#######','#.....#','#.###.#','#...#.#','#.B...#','#######'],x:1,y:1,g:0},vezRover=0;
function desenharLabirinto(d){
 const {mapa}=d,cols=mapa[0].length,lins=mapa.length,t=Math.min(5.1/cols,4.2/lins),xy=(i,j)=>[(i-(cols-1)/2)*t,(j-(lins-1)/2)*t-.45];
 if(mapa!==mapaAtual){
  mapaAtual=mapa;const partes=[];mapa.forEach((l,j)=>[...l].forEach((c,i)=>{const [x,z]=xy(i,j);if(c==='#')partes.push([placa(t*.98,t*.98,t*.34,'#8a5c38','#efdcb6',t*.06,t*.05),x,0,z]);else if(c==='B')partes.push([placa(t*.86,t*.86,.04,'#d79a1c','#f1b32a',.01,.03),x,0,z]);}));
  if(paredes)cena.tirar(paredes);const [x,z]=ponto(3,0,0);paredes=cena.obj(juntar(...partes),{x,z,y:alto,ry:ang(3)});roverEm=null;
 }
 if(!rover)return;const [u,v]=xy(d.x,d.y),alvo=[u,v,-d.g*Math.PI/180],de=roverEm||alvo,vez=++vezRover;
 rover.s=t*.485/2.478; // metade da diagonal do rover cabe em meia casa: nem virando ele encosta na parede
 const p=k=>{if(vez!==vezRover)return;const w=de.map((q,n)=>q+(alvo[n]-q)*k),[x,z]=ponto(3,w[0],w[1]);rover.x=x;rover.z=z;rover.ry=ang(3)+w[2];rover.y=alto+.045+(d.ganhou?.6*4*k*(1-k):0);roverEm=w;};
 cena.animar(roverEm?(d.ganhou?420:260):0,p);
}
addEventListener('rover',e=>{estado=e.detail;if(cena&&peao)desenharLabirinto(estado);});

// ---------- caminho entre ilhas, sempre pela frente dos objetos ----------
function pe(i){const [u,v]=pes[i];return ponto(i,u,v);}
const cacheP={};
function pedra(i,k){
 return cacheP[i+'.'+k]??=(()=>{
  const em=(f,r)=>{const a=ang(i+f);return [Math.sin(a)*(R+r),Math.cos(a)*(R+r)];},longe=(j,p)=>{const [x,z]=ponto(j,0,0);return Math.hypot(p[0]-x,p[1]-z)-ilhas[j%N][5]-.45;};
  if(k===2)return em(.5+(ilhas[i][5]-ilhas[(i+1)%N][5])*.05,2.75);
  for(let f=.2;f<.5;f+=.005){const p=em(k===1?f:1-f,2.35);if(longe(k===1?i:(i+1)%N,p)>=0)return p;}
  return em(k===1?.33:.67,2.35);})();
}

// ---------- peça escolhida: sobe acima das vizinhas, só então gira ----------
let erguida=null;
function levantar(c){if(erguida===c)return;erguida=c||null;if(cena)cena.sujo=true;}
function erguer(dt){
 for(const c of coisas){
  if(!c.projeto&&!c.aula||c.pulando||c.o.s<=0)continue;const teto=c.base+(c.projeto?1.32:1.6),eu=c===erguida,o=c.o;
  if(calmo.matches){if(o.y!==(eu?teto:c.base)){o.y=eu?teto:c.base;cena.sujo=true;}continue;}
  if(eu){if(o.y<teto-.004){o.y+=(teto-o.y)*(1-Math.exp(-dt/110));cena.sujo=true;}if(o.y>teto-.06){o.ry+=dt*.0008;cena.sujo=true;}}
  else if(o.y>c.base){let d=(c.ry-o.ry)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;if(Math.abs(d)>.03)o.ry+=d*(1-Math.exp(-dt/70));else{o.ry=c.ry;o.y=Math.max(c.base,o.y-Math.max(.004,(o.y-c.base+.08)*(1-Math.exp(-dt/90))));}cena.sujo=true;}
 }
}

// ---------- a roda leva o peão e gira o mundo ----------
let antes=null,salto=-1,foco={x:0,y:0,zoom:60};const escuro=hex(marDaNoite);
function area(){
 const r=$('#roda').getBoundingClientRect(),c=carta.getBoundingClientRect(),i=document.body.classList.contains('inicio');
 if(estreito.matches)return i?[0,120,cena.w,r.top]:[0,8,cena.w,innerHeight*.34];
 return i?[0,40,cena.w,r.top+10]:[0,10,c.left,r.top];
}
function mover(t,dt){
 const a=roda.rodas[3].a;if(!Number.isFinite(a))return;const i=Math.floor(a),f=a-i,seg=f*4,s=Math.min(3,Math.floor(seg)),u=seg-s,k=((i%N)+N)%N;
 const p=n=>n===0?pe(k):n===4?pe((k+1)%N):pedra(k,n),A=p(s),B=p(s+1),ya=s===0?alto:.24,yb=s===3?alto:.24;
 if(peao){peao.x=A[0]+(B[0]-A[0])*u;peao.z=A[1]+(B[1]-A[1])*u;peao.y=ya+(yb-ya)*u+.95*4*u*(1-u);peao.sy=1+.12*Math.sin(Math.PI*u);peao.ry=ang(a);}
 const marca=i*4+s;if(salto!==marca){if(salto!==-1&&antes!==null)passo(s);salto=marca;}
 const [x0,y0,x1,y1]=area(),w=Math.max(80,x1-x0),h=Math.max(80,y1-y0),g=1-Math.exp(-dt/(calmo.matches?1:150)),c=cena.cam;
 const lado=n=>Math.max(1,(ilhas[n][5]+.45)/3.8),tam=lado(k)+(lado((k+1)%N)-lado(k))*f,zoom=lim(Math.min(w/8.1,h/5.9)/tam,18,120)*(1-.2*Math.sin(Math.PI*f));
 foco.x+=((x0+x1)/2-cena.w/2-foco.x)*g;foco.y+=((y0+y1)/2-cena.h/2-foco.y)*g;foco.zoom+=(zoom-foco.zoom)*g;
 if(tocando()&&vinil&&k===6&&!calmo.matches){vinil.o.ry-=dt*.0035;cena.sujo=true;}
 if(achado&&!calmo.matches){achado.ry+=dt*.0012;cena.sujo=true;}
 erguer(dt);lembrar(t);
 const chave=[a.toFixed(4),foco.x.toFixed(1),foco.y.toFixed(1),foco.zoom.toFixed(2),noite].join();
 if(chave!==antes){antes=chave;
  c.yaw=ang(a);c.x=Math.sin(c.yaw)*(R+.25);c.z=Math.cos(c.yaw)*(R+.25);c.y=.5;c.ox=foco.x;c.oy=foco.y;c.zoom=foco.zoom;
  const m=mares[k],n=mares[(k+1)%N];cena.fundo=m.map((v,q)=>{const d=v+(n[q]-v)*f;return d+(escuro[q]+d*.1-d)*noite;});cena.ceu=[1-.47*noite,1-.38*noite,1-.1*noite];cena.sujo=true;}
 if(falando){const o=falando.o,[x,y]=cena.projetar([o.x,o.y+falando.h+.25,o.z]),fw=fala.offsetWidth,fh=fala.offsetHeight;
  fala.style.transform='translate('+Math.round(lim(x-fw/2,x0+8,Math.max(x0+8,x1-fw-8)))+'px,'+Math.round(lim(y-fh,8,Math.max(8,y1-fh-4)))+'px)';}
}
// de vez em quando um objeto dá um pulinho, até a pessoa descobrir que pode tocar
function lembrar(t){
 if(calmo.matches||mexeu>1||t-ultimoToque<4200||rolando||roda.arrasto)return;ultimoToque=t;const l=coisas.filter(c=>c.i===roda.atual&&!c.movel&&c!==erguida&&!c.aberto&&!c.pulando);if(l.length){const c=sorteio(l);if(c===templo)return;pulo(c,.22,380);}
}

// ---------- toque na cena ----------
function acha(x,y){
 let m=null,d=1;const z=cena.cam.zoom;
 for(const c of coisas){if(c.i!==roda.atual)continue;const [a,b]=cena.projetar([c.o.x,c.o.y,c.o.z]),[,t]=cena.projetar([c.o.x,c.o.y+c.h,c.o.z]),q=Math.hypot(x-a,y-lim(y,t,b))/Math.max(24,Math.min(c.r,.95)*z);if(q<d){d=q;m=c;}}
 if(m)return m;const [cx,cz]=cena.chao(x,y,alto);for(let i=0;i<N;i++){if(i===roda.atual)continue;const [a,b]=ponto(i,0,0);if(Math.hypot(a-cx,b-cz)<ilhas[i][5])return {ilha:i,nome:'Ir para '+ilhas[i][2]};}
 return null;
}
function tocar(c){mexeu++;ultimoToque=performance.now();dica.style.opacity=0;if(c.ilha!==undefined)roda.ir(c.ilha);else c.acao(c);}
// os mesmos objetos, em botões, para teclado e leitor de tela
function listarCoisas(){
 const vistos=new Set();atalhos.replaceChildren(...coisas.filter(c=>c.i===roda.atual&&!vistos.has(c.nome)&&vistos.add(c.nome)).map(c=>{const b=document.createElement('button');b.type='button';b.className='botao';b.textContent=c.nome;b.onclick=()=>tocar(c);return b;}));
}
if(cena){
 cena.quadro=mover;mundo().catch(e=>{console.error(e);$('#aviso').hidden=false;});
 cena.aoPerder=v=>{antes=null;$('#aviso').hidden=!v;};$('#aviso button').onclick=()=>location.reload();
 const el=$('#cena');let g=null;const larga=vale=>{if(!g)return;const q=g;g=null;if(q.foi)roda.soltar(vale);return q;};
 el.addEventListener('pointerdown',e=>{if(e.button)return;larga(false);try{el.setPointerCapture(e.pointerId);}catch{}g={id:e.pointerId,x:e.clientX,y:e.clientY};});
 el.addEventListener('pointermove',e=>{
  if(g?.id===e.pointerId){if(e.pointerType==='mouse'&&!(e.buttons&1)){larga(true);return;}const dx=e.clientX-g.x;if(!g.foi&&Math.abs(dx)>9){g.foi=true;g.x=e.clientX;roda.pegar(3);el.classList.add('arrasta');dica.style.opacity=0;return;}if(g.foi)roda.levar(-dx/(cena.w*(estreito.matches?.85:.5)));return;}
  if(e.pointerType==='touch')return;const m=acha(e.clientX,e.clientY);el.classList.toggle('peca',Boolean(m));dica.style.opacity=m?1:0;if(m){dica.replaceChildren(...(m.icone?[Object.assign(new Image(20,20),{src:sis(m.icone),alt:''})]:[]),m.nome);dica.style.transform='translate('+Math.min(e.clientX+14,innerWidth-dica.offsetWidth-8)+'px,'+(e.clientY-30)+'px)';}
 });
 el.addEventListener('pointerup',e=>{if(g?.id!==e.pointerId)return;const q=larga(true);el.classList.remove('arrasta');if(q.foi||Math.hypot(e.clientX-q.x,e.clientY-q.y)>9)return;const m=acha(e.clientX,e.clientY);if(m)tocar(m);else{calar();levantar(null);}});
 for(const n of ['pointercancel','lostpointercapture'])el.addEventListener(n,()=>{larga(true);el.classList.remove('arrasta');});addEventListener('blur',()=>larga(false));
 el.addEventListener('pointerleave',()=>{dica.style.opacity=0;});el.addEventListener('wheel',e=>roda.rolar(e),{passive:false});
}
$('#musica').onclick=()=>ladoG(false);
$('#som').onclick=()=>somLigado(!somLigado());aoMudarSom(()=>{$('#musica').hidden=!tocando();$('#som').textContent=somLigado()?'Som ligado':'Som desligado';$('#som').setAttribute('aria-pressed',somLigado());});
addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,.catraca'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'||/^Arrow(Up|Down)$/.test(e.key)&&!carta.contains(e.target)){e.preventDefault();roda.girar(/Down|Right/.test(e.key)?1:-1);}if(e.key==='Escape')calar();});
const qual=h=>ilhas.findIndex(i=>'#'+i[1]===h);addEventListener('hashchange',()=>{const i=Math.max(0,qual(location.hash));if(i!==roda.atual)roda.ir(i);});
corDoTopo();const pedida=qual(window.__rota||'');if(pedida>0)roda.ir(pedida);else listarCoisas();
