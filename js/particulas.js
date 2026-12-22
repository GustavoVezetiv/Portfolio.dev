/* ARQUIVO: js/particulas.js
 * Rede de partículas do hero, o mesmo efeito de ecossistema.vezetiv.dev.
 * Desenha no <canvas id="particulas">, reage ao ponteiro e ao toque,
 * para enquanto uma janela está aberta e fica estática com movimento reduzido.
 */
(() => {
    const canvas = document.getElementById('particulas');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const COR = '190, 225, 245';
    const DIST_CONEXAO = 138;
    const DIST_PONTEIRO = 220;
    const DIST_IMPULSO = 280;
    const PASSO_MS = 1000 / 60;

    const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
    const janela = document.getElementById('v3-app-window');
    const ponteiro = { x: -1000, y: -1000 };
    let largura = 0;
    let altura = 0;
    let particulas = [];
    let quadro = 0;
    let anterior = 0;

    const janelaAberta = () => Boolean(janela) && !janela.classList.contains('hidden');

    function criarParticulas() {
        particulas = Array.from({ length: innerWidth < 640 ? 72 : 108 }, () => ({
            x: Math.random() * largura,
            y: Math.random() * altura,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            raio: Math.random() * 2 + 0.5,
            alfa: Math.random() * 0.4 + 0.2
        }));
    }

    function redimensionar() {
        const larguraAntes = largura;
        const escala = Math.min(devicePixelRatio || 1, 2);
        largura = innerWidth;
        altura = innerHeight;
        canvas.width = Math.round(largura * escala);
        canvas.height = Math.round(altura * escala);
        ctx.setTransform(escala, 0, 0, escala, 0, 0);
        // No celular a barra do navegador muda só a altura: não recomeça a animação por isso.
        if (largura !== larguraAntes) criarParticulas();
        desenhar();
    }

    function mover(passo) {
        const atrito = 0.99 ** passo;
        for (const p of particulas) {
            const dx = p.x - ponteiro.x;
            const dy = p.y - ponteiro.y;
            const dist = Math.hypot(dx, dy);
            if (dist < DIST_PONTEIRO) {
                const forca = (1 - dist / DIST_PONTEIRO) * 0.02 * passo;
                p.vx += dx * forca;
                p.vy += dy * forca;
            }
            p.vx *= atrito;
            p.vy *= atrito;
            p.x += p.vx * passo;
            p.y += p.vy * passo;
            if (p.x < 0) p.x = largura;
            if (p.x > largura) p.x = 0;
            if (p.y < 0) p.y = altura;
            if (p.y > altura) p.y = 0;
        }
    }

    function desenhar() {
        ctx.clearRect(0, 0, largura, altura);
        ctx.lineWidth = 0.6;
        for (let i = 0; i < particulas.length; i++) {
            const a = particulas[i];
            for (let j = i + 1; j < particulas.length; j++) {
                const b = particulas[j];
                const dist = Math.hypot(a.x - b.x, a.y - b.y);
                if (dist >= DIST_CONEXAO) continue;
                ctx.strokeStyle = `rgba(${COR}, ${(1 - dist / DIST_CONEXAO) * 0.24})`;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
            ctx.fillStyle = `rgba(${COR}, ${a.alfa})`;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.raio, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function animar(agora) {
        // O passo acompanha o tempo real: mesma velocidade em telas de 60 e 120 Hz.
        const passo = anterior ? Math.min((agora - anterior) / PASSO_MS, 3) : 1;
        anterior = agora;
        mover(passo);
        desenhar();
        quadro = requestAnimationFrame(animar);
    }

    function sincronizar() {
        const deveAnimar = !movimentoReduzido.matches && !janelaAberta();
        if (deveAnimar && !quadro) {
            anterior = 0;
            quadro = requestAnimationFrame(animar);
        } else if (!deveAnimar && quadro) {
            cancelAnimationFrame(quadro);
            quadro = 0;
        }
    }

    function soltarPonteiro() {
        ponteiro.x = ponteiro.y = -1000;
    }

    addEventListener('pointermove', e => {
        ponteiro.x = e.clientX;
        ponteiro.y = e.clientY;
    }, { passive: true });
    addEventListener('pointerdown', e => {
        if (!quadro) return;
        for (const p of particulas) {
            const dx = p.x - e.clientX;
            const dy = p.y - e.clientY;
            const dist = Math.max(18, Math.hypot(dx, dy));
            if (dist > DIST_IMPULSO) continue;
            const impulso = (1 - dist / DIST_IMPULSO) * 1.8;
            p.vx += (dx / dist) * impulso;
            p.vy += (dy / dist) * impulso;
        }
    }, { passive: true });
    // No toque não existe "passar o mouse": sem isto as partículas fugiriam do último ponto tocado.
    addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') soltarPonteiro(); });
    addEventListener('pointercancel', soltarPonteiro);
    document.documentElement.addEventListener('pointerleave', soltarPonteiro);

    addEventListener('resize', redimensionar);
    movimentoReduzido.addEventListener('change', sincronizar);
    if (janela) new MutationObserver(sincronizar).observe(janela, { attributes: true, attributeFilter: ['class'] });

    redimensionar();
    sincronizar();
})();
