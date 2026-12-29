// Monta cada assunto dentro de um elemento qualquer. As três versões usam os mesmos painéis.
import {projetos,projeto,contato,aulas,ferramentas,tecnologias,certificados,certBase,competencias,evolucao} from './conteudo.js';
import {montar as labirinto} from './labirinto.js';
import {calmo} from './motor.js';
import {ladoG,tocando,aoMudarSom,camadas,camada,aoPulso} from './som.js';
import {retrato} from './retrato.js';
import {decifrar,aoVer,cifravel} from './cifra.js';
export const img=n=>new URL('img/'+n+'.webp',import.meta.url).href;
export const sis=n=>new URL('img/sistemas/'+n+'.svg',import.meta.url).href;
const sistema=(n,l=26)=>n?'<img class="sis" src="'+sis(n)+'" alt="" width="'+l+'" height="'+l+'">':'';
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const fora=(url,t,leve)=>'<a class="botao'+(leve?' leve':'')+'" href="'+url+'" target="_blank" rel="noopener">'+t+'</a>';
const sem=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// marcas: Font Awesome Free 6.7.2 (CC BY 4.0), as mesmas do Catraca atual
const logos={"LinkedIn": ["0 0 448 512", "M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z"], "Instagram": ["0 0 448 512", "M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"], "GitHub": ["0 0 496 512", "M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z"], "Currículo em PDF": ["0 0 24 24", "M5 1h10l5 5v17H5V1zm9 1.8V7h4.2L14 2.8zM7 11v7h1.5v-2.2h.9c1.5 0 2.4-.9 2.4-2.4S10.900 11 9.400 11H7zm1.500 1.300h.8c.7 0 1 .4 1 1.100s-.3 1.100-1 1.100h-.8v-2.200zM12.600 11v7h1.900c1.800 0 2.800-1.200 2.800-3.500S16.300 11 14.500 11h-1.900zm1.500 1.400h.4c.9 0 1.300.6 1.300 2.100s-.4 2.100-1.300 2.100h-.4v-4.200z"]};
const rascunho={assunto:'Conversa sobre o portfólio',mensagem:'Olá, Gustavo!\n\nVi seu portfólio e gostaria de conversar sobre '};
// ícones de assunto dos certificados: mesmas regras e desenhos do Catraca atual
const temas=[[/docker/,'docker','azul'],[/jinja/,'jinja','verm'],[/python/,'python','azul'],[/pandas/,'pandas','verde'],[/flask/,'flask','verde'],[/pytest/,'pytest','azul'],[/postgresql/,'postgresql','azul'],[/rabbitmq/,'rabbitmq','verm'],[/pulumi/,'pulumi','verm'],[/react/,'react','azul'],[/power bi|gr[aá]ficos/,'chart','ouro'],[/excel|planilhas/,'sheet','verde'],[/word|documentos|pdf/,'word','azul'],[/nmap|redes|tcp|vpn/,'network','azul'],[/seguran|firewall|lgpd|hardening/,'shield','verm'],[/dynamics|office|cloud|aws/,'layers','azul'],[/intelig[êe]ncia|(^| )ia( |$)|machine learning/,'stars','ouro'],[/modelagem|data warehouse|bigquery|sql/,'database','verde'],[/atendimento|lideran[cç]a|comunica[cç][aã]o/,'people','azul'],[/html|fullstack/,'html5','verm'],[/(^| )git( |$)/,'git','verm'],[/scrum|gest[aã]o|planejamento|especifica[cç][aã]o|tempo/,'board','verde'],[/aerodin[âa]mica|avia[cç][aã]o/,'plane','azul'],[/django/,'django','verde'],[/api|arquitetura|clean code|estruturas/,'code','verde'],[/power ?point/,'board','ouro'],[/linux/,'shield','verm'],[/scrum|[aá]gil/,'board','verde']];
const assunto=t=>temas.find(([r])=>r.test(t.toLowerCase()))||[0,'code','verde'];
const simbolo=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#as-'+id+'"/></svg>';
const icone=t=>{const [,id,cor]=assunto(t);return '<svg class="selo '+cor+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#as-'+id+'"/></svg>';};
let pedidos;function simbolos(){pedidos??=fetch(new URL('img/assuntos.svg',import.meta.url)).then(r=>r.ok?r.text():Promise.reject(r.status)).then(t=>{const d=document.createElement('div');d.hidden=true;d.innerHTML=t.replace(/id="/g,'id="as-');d.querySelector('svg').style.cssText='position:absolute;width:0;height:0';d.hidden=false;d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';document.body.append(d);}).catch(e=>{pedidos=null;console.error('ícones',e);});}
const pilha=(l,rotulo)=>'<ul class="stack" aria-label="'+rotulo+'">'+l.map(([n,i,c])=>'<li tabindex="0" style="--cor:'+c+'"><span>'+n+'</span>'+simbolo(i)+'</li>').join('')+'</ul>';
// sem mouse para passar por cima, os nomes se revezam com os ícones
function revezar(el){
 simbolos();const li=[...el.querySelectorAll('.stack li')],n=li.length;let k=0;if(calmo.matches||!n)return;
 const t=setInterval(()=>{if(document.hidden||el.querySelector('.stack:hover'))return li.forEach(x=>x.classList.remove('vez'));li.forEach((x,i)=>x.classList.toggle('vez',i===k%Math.max(2,n)||n>6&&i===(k+5)%n));k++;},1100);return()=>clearInterval(t);
}
const secoes={
 gustavo:el=>{
  el.innerHTML='<div class="foto"></div><h2>Além da bancada</h2>'+
  '<p>Sou o Gustavo. Gosto de entender como as coisas funcionam, de ajudar quem travou em algum ponto e de construir ferramentas para resolver problemas que encontro de perto.</p>'+
  '<p>Se der para juntar gente em volta de um tabuleiro, essa é minha primeira escolha. Fora da mesa, gosto de filmes, séries, música e livros. Quando dá pra sair da cidade, vou fazer uma trilha.</p>'+
  '<blockquote>'+evolucao+'</blockquote>'+
  pilha(ferramentas,'Ferramentas de trabalho')+'<div class="linha">'+fora(contato.cv,'Currículo em PDF')+'</div>';
  el.querySelector('.foto').append(retrato(img('gustavo'),'Retrato do Gustavo'));return revezar(el);},
 projetos:(el,o)=>{el.innerHTML='<h2>Projetos</h2><ul class="pecas">'+projetos.map(p=>'<li><button type="button" data-p="'+p.id+'"><img src="'+img(p.malha)+'" alt="" width="96" height="96" loading="lazy"><span class="nome">'+sistema(p.icone)+'<span>'+p.titulo+'</span></span></button></li>').join('')+'</ul>';
  el.querySelector('.pecas').onclick=e=>{const b=e.target.closest('[data-p]');if(b)o.aoProjeto(b.dataset.p);};},
 oficina:el=>{el.innerHTML='<h2>O caminho do rover</h2><p>Na oficina de robótica, minha turma programa um rover para sair do labirinto. O que acontece se a gente mudar só um bloco?</p><div class="lab"></div>';return labirinto(el.querySelector('.lab'));},
 ensinar:(el,o)=>{
  el.innerHTML='<h2>Também dou aula</h2><p>Sou professor de Informática no IFMT. Boa parte do que construo começa em um problema de sala.</p><div class="aulas">'+aulas.map(a=>'<details name="aula" data-a="'+a.id+'"><summary>'+sistema(a.icone,34)+'<span><b>'+a.titulo+'</b>'+a.resumo+'</span></summary><div>'+(a.foto?'<img src="'+img(a.foto)+'" alt="'+a.alt+'" width="960" height="541" loading="lazy">':'')+'<p>'+a.texto+'</p><div class="linha">'+a.links.map(([u,t])=>fora(u,t)).join('')+(a.ir?'<button type="button" class="botao leve" data-ir="'+a.ir+'">'+a.irTexto+'</button>':'')+(a.projeto?'<button type="button" class="botao leve" data-p="'+a.projeto+'">Ver o projeto</button>':'')+'</div></div></details>').join('')+'</div>';
  el.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open){el.querySelectorAll('details').forEach(q=>{if(q!==d)q.open=false;});o.aoAula?.(d.dataset.a);}}));
  el.querySelector('.aulas').addEventListener('click',e=>{const b=e.target.closest('[data-p],[data-ir]');if(b?.dataset.p)o.aoProjeto(b.dataset.p);else if(b)o.aoIr?.(b.dataset.ir);});
  if(!o.aoIr)el.querySelectorAll('[data-ir]').forEach(b=>b.remove());},
 estudos:el=>{
  let g='',ob;const areas=[['','Todos'],['dev','Código e dados'],['infra','Infra'],['office','Escritório'],['comp','Competências']];
  el.innerHTML='<h2>Certificados e competências</h2><div class="filtro"><input type="search" placeholder="python, segurança, liderança" aria-label="Buscar certificado ou competência"><div role="group" aria-label="Filtro">'+areas.map(([k,t])=>'<button type="button" data-g="'+k+'">'+t+'</button>').join('')+'</div></div><p class="conta" role="status"></p><ul class="certs"></ul>';
  simbolos();const q=el.querySelector('input'),lista=el.querySelector('.certs'),conta=el.querySelector('.conta');
  const qtd=(n,um,mais)=>n?n+' '+(n>1?mais:um):'';
  const ver=()=>{
   const t=sem(q.value).split(/\s+/).filter(Boolean),bate=c=>t.every(k=>sem(c[1]+' '+c[2]).includes(k));
   const certs=g==='comp'?[]:certificados.map((c,i)=>[...c,i]).filter(c=>(!g||c[0]===g)&&bate(c)),comps=g&&g!=='comp'?[]:competencias.filter(bate);
   conta.textContent=[qtd(certs.length,'certificado','certificados'),qtd(comps.length,'competência','competências')].filter(Boolean).join(' e ')||'Nada com esse nome. Tente outra palavra.';
   lista.innerHTML=certs.map(c=>'<li data-c="'+c[4]+'"><a href="'+certBase+c[3]+'" target="_blank" rel="noopener">'+icone(c[1])+'<span><b>'+cifravel(esc(c[1]))+'</b><small>'+esc(c[2])+'</small></span></a></li>').join('')+
    comps.map(c=>'<li class="comp">'+icone(c[1]+' '+c[2])+'<span><b>'+cifravel(esc(c[1]))+'</b><small>'+(g?'':'Competência, ')+esc(c[2])+'</small></span></li>').join('');
   ob?.disconnect();ob=aoVer(el,'.certs .cifra');
   el.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===g));};
  q.oninput=ver;el.querySelector('.filtro').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b){g=b.dataset.g;ver();}});ver();
  el.sortear=()=>{if(q.value||g){q.value='';g='';ver();}const l=el.querySelectorAll('[data-c]'),li=l[Math.floor(Math.random()*l.length)];l.forEach(x=>x.classList.toggle('sorteado',x===li));li.scrollIntoView({block:'center',behavior:calmo.matches?'auto':'smooth'});decifrar(li.querySelector('.cifra'),900,250);const c=certificados[+li.dataset.c];return {titulo:c[1],origem:c[2],link:certBase+c[3]};};
  return()=>{ob?.disconnect();delete el.sortear;};},
 escutar:el=>{
  el.innerHTML='<div class="album"><div class="capa"><i class="vinil" aria-hidden="true"></i><img src="'+img('capa')+'" alt="Capa do Lado G: montanha vermelha facetada com uma trilha até o topo" width="640" height="640"></div><div class="ondas" aria-hidden="true">'+[220,330,392,294,247,330,440,294].map(f=>'<i style="--a:'+(f/440).toFixed(2)+'"></i>').join('')+'</div>'+
  '<div class="faixa"><button type="button" class="tocar" data-tocar><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M7 4v16l13-8z"/><path class="s" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><div><h2>Lado G</h2><p>GV Discos</p></div></div></div>'+
  '<div class="mesa-som" role="group" aria-label="Camadas da música">'+[['tema','Tema'],['batida','Batida'],['baixo','Baixo'],['voz','Voz']].map(([k,t])=>'<button type="button" data-camada="'+k+'">'+t+'</button>').join('')+'</div>'+
  '<p>Isso aqui era pra ser só um teste do portfólio. O dado vermelho virou montanha, a montanha virou capa, e a capa pediu uma música.</p><p>Quando ouvi a faixa pronta, achei boa demais pra deixar perdida. Liga a batida, o baixo e a voz e monta a sua versão.</p>';
  const a=el.querySelector('.album'),b=el.querySelector('[data-tocar]'),ondas=[...el.querySelectorAll('.ondas i')];b.onclick=()=>ladoG();
  el.querySelector('.mesa-som').onclick=e=>{const c=e.target.closest('[data-camada]');if(c)camada(c.dataset.camada);};
  const f1=aoMudarSom(()=>{b.setAttribute('aria-label',tocando()?'Parar a música':'Ouvir o tema');a.classList.toggle('toca',tocando());if(!tocando())ondas.forEach(o=>o.classList.remove('viva'));el.querySelectorAll('[data-camada]').forEach(c=>c.setAttribute('aria-pressed',camadas[c.dataset.camada]));}),f2=aoPulso(i=>ondas.forEach((o,k)=>o.classList.toggle('viva',k===i)));
  return()=>{f1();f2();};},
 contato:(el,o)=>{
  el.innerHTML='<h2>Fala comigo</h2><form class="carta-form"><p class="para"><span>Para</span><b>'+contato.email+'</b></p><label for="assunto">Assunto</label><input id="assunto" maxlength="160" autocomplete="off"><label for="mensagem">Mensagem</label><textarea id="mensagem" rows="7" maxlength="1800"></textarea><div class="linha"><a class="botao" data-enviar target="_blank" rel="noopener">Enviar pelo Outlook</a><button type="button" class="botao leve" data-copiar>Copiar mensagem</button></div><p class="conta" role="status"></p></form>'+
  '<ul class="redes">'+[...contato.redes,['Currículo em PDF',contato.cv]].map(([n,u])=>'<li><a href="'+u+'" target="_blank" rel="noopener" aria-label="'+n+'" title="'+n+'"><svg aria-hidden="true" viewBox="'+logos[n][0]+'"><path fill="currentColor" fill-rule="evenodd" d="'+logos[n][1]+'"/></svg></a></li>').join('')+'</ul>';
  const a=el.querySelector('#assunto'),m=el.querySelector('#mensagem'),b=el.querySelector('[data-enviar]'),s=el.querySelector('.conta');a.value=rascunho.assunto;m.value=rascunho.mensagem;
  const monta=()=>{rascunho.assunto=a.value;rascunho.mensagem=m.value;b.href='https://outlook.live.com/mail/0/deeplink/compose?to='+encodeURIComponent(contato.email)+'&subject='+encodeURIComponent(a.value)+'&body='+encodeURIComponent(m.value);};
  a.oninput=m.oninput=monta;monta();el.querySelector('form').onsubmit=e=>e.preventDefault();
  b.addEventListener('click',()=>{s.textContent='Abriu no Outlook. Falta só enviar por lá.';o.aoEnviar?.();});
  el.querySelector('[data-copiar]').onclick=async()=>{const t='Para: '+contato.email+'\nAssunto: '+a.value+'\n\n'+m.value;try{await navigator.clipboard.writeText(t);s.textContent='Mensagem e endereço copiados.';}catch{m.focus();m.select();s.textContent='Texto selecionado. É só copiar e mandar para '+contato.email+'.';}};
  el.escrever=()=>{m.focus({preventScroll:true});m.setSelectionRange(m.value.length,m.value.length);};return()=>{delete el.escrever;};}
};
let desfaz;
export function mostrar(el,nome,o={}){
 desfaz?.();desfaz=null;el.scrollTop=0;
 if(secoes[nome]){desfaz=secoes[nome](el,o)||null;return;}
 const p=projeto(nome);if(!p){el.replaceChildren();return;}
 el.innerHTML='<article class="projeto">'+(o.semImagem?'':'<img class="peca" src="'+img(p.malha)+'" alt="" width="220" height="220">')+'<p class="tema">'+p.tema+'</p><h2>'+sistema(p.icone,40)+cifravel(p.titulo)+'</h2><p class="pergunta">'+p.pergunta+'</p><p>'+p.resposta+'</p>'+(p.nota?'<p class="nota">'+p.nota+'</p>':'')+
 pilha(p.tech.map(t=>[t,...tecnologias[t]||['code','#3b6a53']]),'Tecnologias')+(p.link?'<div class="linha">'+fora(p.link,p.cta)+'</div>':'')+'</article>';decifrar(el.querySelector('h2 .cifra'),320);desfaz=revezar(el)||null;
}
