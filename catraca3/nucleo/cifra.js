// O efeito de texto sendo decifrado, o mesmo dos projetos do Catraca atual. O texto real fica sempre legível para leitor de tela.
import {calmo} from './motor.js';
export const cifravel=t=>'<span class="so-leitor">'+t+'</span><span class="cifra" aria-hidden="true">'+t+'</span>';
const sinais='0123456789<>/+:#';
export function decifrar(el,ms=420,espera=0){
 const texto=el.dataset.texto??=el.textContent;
 if(calmo.matches){el.textContent=texto;return;}
 const vez=el.cifra=(el.cifra||0)+1,t0=performance.now()+espera;
 const q=t=>{if(!el.isConnected||el.cifra!==vez)return;const f=Math.min(1,Math.max(0,(t-t0)/ms)),n=Math.floor(f*texto.length);
  el.textContent=f===1?texto:[...texto].map((c,i)=>i<n||c===' '?c:sinais[(i*13+Math.floor(t/43))%sinais.length]).join('');if(f<1)requestAnimationFrame(q);};
 requestAnimationFrame(q);
}
// decifra cada item na primeira vez em que aparece na tela
export function aoVer(raiz,seletor){
 const ob=new IntersectionObserver(es=>{let k=0;for(const e of es)if(e.isIntersecting){ob.unobserve(e.target);decifrar(e.target,520,k++*45);}},{threshold:.2});
 raiz.querySelectorAll(seletor).forEach(e=>ob.observe(e));return ob;
}
