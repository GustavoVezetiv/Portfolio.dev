// O caminho do rover: a pessoa monta a sequência inteira e o rover a cumpre uma única vez, do começo ao fim.
import {calmo} from './motor.js';
import {passo,tique,erro,chegou} from './som.js';
export const niveis={facil:['Fácil',['#######','#.....#','#.###.#','#...#.#','#.B...#','#######']],
 medio:['Médio',['#########','#...#...#','###.#.#.#','#...#.#B#','#.###.###','#......##','#########']],
 dificil:['Difícil',['###########','#.....#...#','#####.#.#.#','#.....#.#.#','#.#####.#.#','#.#...#.#B#','#.#.#.#.###','#...#.....#','###########']]};
const dirs=[[1,0],[0,1],[-1,0],[0,-1]],MAX=80;
const ops={andar:['↑','Avançar','uma casa'],direita:['↱','Virar à direita',''],esquerda:['↰','Virar à esquerda',''],parede:['⇥','Avançar até a parede','']};
const guardado={nivel:'facil',seqs:{facil:[],medio:[],dificil:[]}}; // sobrevive a girar a catraca e voltar
export function montar(el){
 let mapa,x,y,d,n,timer,seq=guardado.seqs[guardado.nivel],fila=[],vez=-1;
 el.innerHTML='<div class="lab-niveis" role="group" aria-label="Nível">'+Object.entries(niveis).map(([k,[t]])=>'<button type="button" data-n="'+k+'">'+t+'</button>').join('')+'</div>'+
 '<div class="lab-mapa" role="img"></div>'+
 '<div class="lab-ops" role="group" aria-label="Adicionar bloco">'+Object.entries(ops).map(([k,[i,t]])=>'<button type="button" data-op="'+k+'"><b aria-hidden="true">'+i+'</b>'+t+'</button>').join('')+'</div>'+
 '<ol class="lab-seq" aria-label="Sua sequência. Toque em um bloco para tirar."></ol>'+
 '<div class="linha"><button type="button" class="botao" data-rodar>Executar</button><button type="button" class="botao leve" data-desfazer>Desfazer</button><button type="button" class="botao leve" data-limpar>Limpar</button></div><p class="lab-voz" role="status"></p>';
 const $=s=>el.querySelector(s),grade=$('.lab-mapa'),voz=$('.lab-voz'),lista=$('.lab-seq');let robo;
 const livre=()=>{const c=mapa[y+dirs[d][1]]?.[x+dirs[d][0]];return c==='.'||c==='B';};
 const diz=t=>{voz.textContent=t;grade.setAttribute('aria-label','Labirinto. Rover na coluna '+(x+1)+', linha '+(y+1)+', voltado para '+['leste','sul','oeste','norte'][d]);};
 const pinta=()=>{
  el.dispatchEvent(new CustomEvent('rover',{bubbles:true,detail:{mapa,x,y,g:robo.g,ganhou:mapa[y][x]==='B',andando:Boolean(timer)}}));
  robo.style.transform='translate('+x*100+'%,'+y*100+'%)';robo.firstChild.style.transform='rotate('+robo.g+'deg)';[...lista.children].forEach((b,i)=>b.classList.toggle('vez',i===vez));
 };
 const para=()=>{clearInterval(timer);timer=null;vez=-1;$('[data-rodar]').textContent='Executar';};
 function zerar(t){para();x=y=1;d=n=0;robo.g=0;grade.querySelectorAll('.rastro').forEach(c=>c.classList.remove('rastro'));grade.classList.remove('ganhou');pinta();diz(t);}
 function escolher(k){
  para();guardado.nivel=k;seq=guardado.seqs[k];mapa=niveis[k][1];grade.style.setProperty('--c',mapa[0].length);grade.style.setProperty('--l',mapa.length);
  grade.innerHTML=mapa.flatMap((l,i)=>[...l].map((c,j)=>'<span class="'+(c==='#'?'muro':c==='B'?'saida':'')+'">'+(i===1&&j===1?'A':c==='B'?'B':'')+'</span>')).join('')+'<i class="robo"><b></b></i>';robo=grade.querySelector('.robo');
  el.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===k));blocos();zerar('');
 }
 const total=()=>seq.reduce((a,b)=>a+b.n,0);
 function blocos(){
  lista.innerHTML=seq.map((b,i)=>'<li><button type="button" data-i="'+i+'" aria-label="'+ops[b.op][1]+(b.n>1?', '+b.n+' vezes':'')+'. Tirar" title="Tirar"><b aria-hidden="true">'+ops[b.op][0]+'</b>'+(b.n>1?'<span aria-hidden="true">'+b.n+'</span>':'')+'</button></li>').join('')||'<li class="vazio">Seus blocos entram aqui.</li>';
  for(const s of ['rodar','desfazer','limpar'])$('[data-'+s+']').disabled=!seq.length;lista.scrollTop=lista.scrollHeight;
 }
 function fim(t,som){para();som?.();pinta();diz(t);}
 function anda(){
  if(!fila.length)return fim('Parou aqui. Falta bloco.',tique);
  const b=fila[0];vez=b.i;
  if(b.op==='direita'||b.op==='esquerda'){const s=b.op==='direita'?1:-1;d=(d+4+s)%4;robo.g+=90*s;fila.shift();tique();}
  else if(!livre()){
   if(b.op==='parede'){fila.shift();return anda();}
   return fim('Bateu na parede no bloco '+(b.i+1)+'.',erro);
  }else{grade.children[y*mapa[0].length+x].classList.add('rastro');x+=dirs[d][0];y+=dirs[d][1];passo(n%8);if(b.op==='andar')fila.shift();}
  n++;
  if(mapa[y][x]==='B'){grade.classList.add('ganhou');return fim('Chegou! '+seq.length+(seq.length>1?' blocos.':' bloco.'),chegou);}
  pinta();diz(ops[b.op][1]+'.');
 }
 function rodar(){
  if(timer){para();pinta();diz('Parado.');return;}if(!seq.length){diz('Falta escolher os blocos.');return;}
  zerar('');fila=seq.flatMap((b,i)=>Array.from({length:b.n},()=>({op:b.op,i})));
  $('[data-rodar]').textContent='Parar';timer=setInterval(anda,calmo.matches?140:330);
 }
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.n)return escolher(b.dataset.n);if('rodar' in b.dataset)return rodar();
  if(timer)para();
  if(b.dataset.op){if(total()>=MAX)return diz('Já são '+MAX+' passos. Tire algum antes de pôr outro.');const u=seq.at(-1);if(u?.op===b.dataset.op&&u.op==='andar'&&u.n<9)u.n++;else seq.push({op:b.dataset.op,n:1});tique();}
  else if(b.dataset.i){const i=+b.dataset.i;if(--seq[i].n<1)seq.splice(i,1);}
  else if('desfazer' in b.dataset){const u=seq.at(-1);if(u&&--u.n<1)seq.pop();}
  else if('limpar' in b.dataset)seq.length=0;
  const i=b.dataset.i;blocos();if(n)zerar('');
  if(i!==undefined)(lista.querySelectorAll('button')[Math.min(+i,seq.length-1)]||$('[data-op]')).focus({preventScroll:true});
 });
 el.rodar=rodar;escolher(guardado.nivel);return para;
}
