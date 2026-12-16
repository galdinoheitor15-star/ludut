/* Movimento ligado à rolagem. Nada começa escondido: sem JavaScript a página inteira aparece. */
import { criarCortina } from './cortina.js?v=9';
import { $, $$, calmo, EASE } from './util.js?v=9';

const largo = matchMedia('(min-width: 901px)');
const nativo = CSS.supports('animation-timeline: --x') && CSS.supports('view-timeline-name: --x');

export function movimento() {
  const topo = $('.topo');
  const faixa = $('.filme'), trilho = $('.filme__trilho'), janela = $('.filme__janela');
  const fim = $('.fim'), fotos = $$('.ideias__foto'), ideias = $$('.ideia');

  // topo claro quando a abertura sai de trás dele
  new IntersectionObserver(([e]) => topo.classList.toggle('topo--palco', e.isIntersecting), { rootMargin: '-70px 0px 0px 0px' }).observe($('#inicio'));

  // a cortina do fim só é criada quando a pessoa chega perto
  let pano = null, fimPerto = false;
  const perto = new IntersectionObserver(([e]) => {
    fimPerto = e.isIntersecting;
    if (fimPerto && !pano) { pano = criarCortina($('#cortinaFim'), { borda: .06, aberta: calmo.matches ? 0 : 1, luz: .75 }); pano.y = .55; if (parado()) pano.parada = true; }
    if (fimPerto) rolar();
  }, { rootMargin: '120% 0px' });
  const parado = () => $('#pausa').textContent === 'Continuar';

  /* Faixa da campanha: no computador corre para o lado enquanto a página desce. Onde o
     navegador permite, quem move é o CSS (view-timeline), no mesmo ritmo da rolagem. */
  let curso = 0, faixaY = 0, fimY = 0, fimH = 1, alt = innerHeight;
  const medir = () => {
    const preso = largo.matches && !calmo.matches; alt = innerHeight;
    faixa.classList.toggle('preso', preso); faixa.classList.toggle('nativo', preso && nativo);
    curso = preso ? trilho.scrollWidth - janela.clientWidth : 0;
    faixa.style.height = preso ? `${alt + curso}px` : ''; faixa.style.setProperty('--curso', `${-curso}px`);
    if (!preso || nativo) trilho.style.transform = '';
    faixaY = faixa.getBoundingClientRect().top + scrollY; const r = fim.getBoundingClientRect(); fimY = r.top + scrollY; fimH = Math.max(1, r.height - alt);
    rolar();
  };
  let marcado = false, fechou = null;
  const rolar = () => {
    marcado = false; const y = scrollY;
    if (curso && !nativo) trilho.style.transform = `translate3d(${-Math.max(0, Math.min(1, (y - faixaY) / curso)) * curso}px,0,0)`;
    if (!fimPerto) return;
    const k = calmo.matches ? 1 : Math.max(0, Math.min(1, (y - fimY) / fimH)), f = Math.max(0, Math.min(1, (k - .12) / .62));
    if (pano) { const o = 1 - f * f * (3 - 2 * f); pano.aberta = o; }
    if (fechou !== k > .7) { fechou = k > .7; fim.classList.toggle('fechou', fechou); }
  };
  addEventListener('scroll', () => { if (!marcado && (fimPerto || (curso && !nativo))) { marcado = true; requestAnimationFrame(rolar); } }, { passive: true });
  // a altura da página muda quando o catálogo abre ou filtra
  let espM = 0; new ResizeObserver(() => { clearTimeout(espM); espM = setTimeout(medir, 80); }).observe(document.body);
  addEventListener('resize', medir); medir(); perto.observe(fim);
  // foco pelo teclado dentro da faixa presa: leva a página até a foto
  trilho.addEventListener('focusin', (e) => { if (!curso || !e.target.matches(':focus-visible')) return; janela.scrollLeft = 0; const x = e.target.offsetLeft; scrollTo({ top: faixaY + Math.min(curso, Math.max(0, x - 120)) }); });

  // presentes: a foto muda conforme a ideia que está sendo lida
  const troca = (i) => fotos.forEach((f, k) => { f.classList.toggle('ver', k <= i); });
  const ob = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) troca(ideias.indexOf(e.target)); }), { rootMargin: '-50% 0px -49% 0px' });
  ideias.forEach((i) => ob.observe(i));

  // fotos das lojas assentam ao chegar, uma vez
  if (!calmo.matches) {
    const abre = new IntersectionObserver((l) => l.forEach(({ target: el, isIntersecting }) => {
      if (!isIntersecting) return; abre.unobserve(el);
      $('img', el)?.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 1500, easing: EASE });
    }), { threshold: .2 });
    $$('[data-abre]').forEach((el) => abre.observe(el));
  }
  // pausa global do que se move sozinho no fim
  $('#pausa').addEventListener('click', () => { if (pano) { pano.parada = parado(); } });
}
