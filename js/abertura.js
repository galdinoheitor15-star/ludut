/* Carregamento (a logo é escrita sobre a cortina fechada) e palco da abertura. */
import { PECAS, CANETA } from './marca.js?v=9';
import { criarCortina } from './cortina.js?v=9';
import { achar } from './produtos.js?v=9';
import { $, $$, esc, preco, calmo, espera, EASE, EASE_IO } from './util.js?v=9';

/* larg = largura do calçado em relação ao palco; giro = corrige o ângulo da foto para apoiar no pedestal */
const ELENCO = [
  { id: 'julya', larg: 92 }, { id: 'sabrynna', larg: 94 },
  { id: 'thamires', larg: 86 }, { id: 'ladislene', larg: 70, giro: 6 }
];
const ESPERA = 6000;
const palco = $('#inicio');
let cortina, atual = -1, relogio = 0, vez = 0, pausado = calmo.matches, visivel = true, pronto = false;

/* ---------- Carregamento ---------- */
function montaLogo() {
  const letras = PECAS.map((d, i) => (i === 1 ? '' : `<g class="letra"><path d="${d}" fill-rule="evenodd"/></g>`)).join('');
  $('#cargaLogo').innerHTML = `<defs>
    <linearGradient id="ouro" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe394"/><stop offset=".5" stop-color="#f2c97c"/><stop offset="1" stop-color="#d99f52"/></linearGradient>
    <clipPath id="vao"><rect x="-10" y="122" width="860" height="206"/></clipPath>
    <mask id="caneta" maskUnits="userSpaceOnUse" x="0" y="0" width="840" height="130"><path d="${CANETA}" pathLength="1" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></mask>
  </defs><g fill="url(#ouro)"><path class="assina" d="${PECAS[1]}" fill-rule="evenodd" mask="url(#caneta)"/><g clip-path="url(#vao)">${letras}</g></g>`;
}
async function carregamento(imagens) {
  const carga = $('#carga'); montaLogo();
  let repetida = false; try { repetida = !!sessionStorage.ludutAbriu; sessionStorage.ludutAbriu = 1; } catch { /* navegação privada */ }
  const vel = repetida ? .5 : 1;
  let pular; const pulou = new Promise((r) => { pular = r; });
  const tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pular(); } };
  carga.addEventListener('click', pular); addEventListener('keydown', tecla);

  // a escrita só começa com a cortina pronta, para não engasgar
  await Promise.race([cortina.pronta, espera(1500)]);
  if (!calmo.matches) {
    const pena = $('#caneta path');
    pena.style.strokeDasharray = '1 1.1';
    pena.animate([{ strokeDashoffset: 1.05 }, { strokeDashoffset: 0 }], { duration: 1500 * vel, delay: 200 * vel, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' });
    $$('#cargaLogo .letra').forEach((g, i) => g.animate([{ transform: 'translateY(210px)' }, { transform: 'none' }], { duration: 1000 * vel, delay: (850 + i * 90) * vel, easing: EASE, fill: 'both' }));
    await Promise.race([Promise.all([espera(2450 * vel), Promise.race([imagens, espera(6000)])]), pulou]);
  } else await Promise.race([imagens, espera(4000), pulou]);

  removeEventListener('keydown', tecla);
  document.documentElement.classList.remove('carregando');
  const abre = cortina.mover(1, 2300);
  if (!calmo.matches) {
    carga.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.12)' }], { duration: 700, easing: EASE, fill: 'forwards' }).finished.then(() => carga.remove());
    await espera(650);
  } else carga.remove();
  return abre;
}

/* ---------- Palco ---------- */
const imagem = (id) => { const i = new Image(); i.src = `img/abertura/${id}.webp`; return i.decode().then(() => i); };
const cache = {};
const carrega = (id) => (cache[id] ??= imagem(id).catch((e) => { delete cache[id]; throw e; }));

async function entrar(i) {
  if (i === atual) return agenda();
  const minha = ++vez, e = ELENCO[i], p = achar(e.id); clearTimeout(relogio);
  let img; try { img = await carrega(e.id); } catch { if (minha === vez) agenda(); return; }
  if (minha !== vez) return;
  const sentido = i >= atual ? 1 : -1, calma = calmo.matches; atual = i;

  const cena = $('#sapato'), velho = $('.sapato:not(.sai)', cena), novo = document.createElement('div');
  novo.className = 'sapato'; novo.style.width = e.larg + '%'; novo.style.setProperty('--giro', (e.giro || 0) + 'deg');
  img.alt = `${p.rotulo} ${p.nome}`; novo.append(img); cena.append(novo);
  if (velho) {
    velho.classList.add('sai'); velho.setAttribute('aria-hidden', 'true');
    if (calma) velho.remove();
    else velho.animate([{ transform: 'translateX(-50%)', opacity: 1 }, { transform: `translateX(${-50 - 70 * sentido}%) rotate(${-5 * sentido}deg)`, opacity: 0 }], { duration: 520, easing: EASE_IO, fill: 'forwards' }).finished.then(() => velho.remove(), () => velho.remove());
  }
  if (!calma) novo.animate([{ transform: `translateX(${-50 + 80 * sentido}%) rotate(${6 * sentido}deg)`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'translateX(-50%)', opacity: 1 }], { duration: 1200, delay: velho ? 260 : 120, easing: EASE, fill: 'backwards' });

  const nome = $('#palcoNome'), antigo = $('.nomao:not(.sai)', nome), big = document.createElement('span');
  big.className = 'nomao'; big.style.setProperty('--n', Math.max(5, p.nome.length)); big.innerHTML = [...p.nome].map((l) => `<span><i>${esc(l)}</i></span>`).join('');
  nome.append(big);
  if (antigo) { antigo.classList.add('sai'); if (calma) antigo.remove(); else antigo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease', fill: 'forwards' }).finished.then(() => antigo.remove(), () => antigo.remove()); }
  if (!calma) $$('i', big).forEach((l, k) => l.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 1100, delay: 260 + k * 45, easing: EASE, fill: 'backwards' }));

  const ficha = $('#ficha');
  ficha.innerHTML = `<p class="ficha__nome">${esc(p.rotulo)} ${esc(p.nome)}</p><p class="ficha__preco">${preco(p)}</p><button type="button" class="bt" data-ver="${p.id}">Ver ${esc(p.nome)}</button>`;
  if (!calma) [...ficha.children].forEach((el, k) => el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 380 + k * 60, easing: EASE, fill: 'backwards' }));
  $$('#elenco button').forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  agenda();
}
function agenda() {
  clearTimeout(relogio);
  const corre = pronto && !pausado && visivel && !document.hidden && !$('dialog[open]');
  palco.classList.toggle('corre', corre);
  if (corre) relogio = setTimeout(() => entrar((atual + 1) % ELENCO.length), ESPERA);
}
function pintaPausa() {
  const b = $('#pausa'); b.textContent = pausado ? 'Continuar' : 'Pausar'; b.setAttribute('aria-label', pausado ? 'Continuar a troca automática' : 'Pausar a troca automática');
  if (cortina) { cortina.parada = pausado; }
}

export async function abertura() {
  cortina = criarCortina($('#cortina'), { borda: .075 });
  cortina.y = .52;
  $('#elenco').innerHTML = ELENCO.map((e) => `<li><button type="button" data-cena="${e.id}">${esc(achar(e.id).nome)}<i></i></button></li>`).join('');
  $('#elenco').addEventListener('click', (ev) => { const b = ev.target.closest('[data-cena]'); if (b) entrar(ELENCO.findIndex((e) => e.id === b.dataset.cena)); });
  $('#pausa').addEventListener('click', () => { pausado = !pausado; pintaPausa(); agenda(); });
  pintaPausa();
  document.addEventListener('visibilitychange', agenda);
  document.addEventListener('ludut:janela', agenda);
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; agenda(); }, { threshold: .3 }).observe(palco);
  // o refletor acompanha o mouse
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calmo.matches) {
    palco.addEventListener('pointermove', (e) => { if (pausado) return; cortina.x = .5 + (e.clientX / innerWidth - .5) * .35; cortina.y = .52 - (e.clientY / innerHeight - .5) * .2; });
    palco.addEventListener('pointerleave', () => { cortina.x = .5; cortina.y = .52; });
  }
  // arrastar troca de calçado no celular
  let x0 = null, y0 = 0;
  palco.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  palco.addEventListener('touchend', (e) => {
    if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) entrar((atual + (dx < 0 ? 1 : -1) + ELENCO.length) % ELENCO.length);
  }, { passive: true });

  await carregamento(Promise.allSettled([carrega(ELENCO[0].id), document.fonts.ready]));
  pronto = true; palco.classList.add('aceso');
  await entrar(0);
  // os outros calçados ficam prontos (baixados e decodificados) antes da vez deles
  for (const e of ELENCO) await carrega(e.id).catch(() => {});
}
