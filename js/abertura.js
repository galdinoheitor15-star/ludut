/* Carregamento (a logo é escrita sobre a cortina fechada) e palco: a cliente escreve o
   próprio nome, a cortina fecha e abre de novo com o calçado que tem esse nome. */
import { PECAS, CANETA } from './marca.js?v=12';
import { criarCortina } from './cortina.js?v=12';
import { achar } from './produtos.js?v=12';
import { LOJAS } from './config.js?v=12';
import { lista, parecidos } from './nomes.js?v=12';
import { $, $$, esc, precoFrase, foto, zap, calmo, espera, EASE } from './util.js?v=12';

const palco = $('#inicio'), quadro = $('#cena'), campo = $('#seuNome'), saida = $('#saida');
let cortina, vez = 0;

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
  if (!calmo.matches) carga.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.12)' }], { duration: 700, easing: EASE, fill: 'forwards' }).finished.then(() => carga.remove());
  else carga.remove();
  return cortina.mover(1, 2300);
}

/* ---------- Palco ---------- */
/* A letra gigante encolhe conforme o nome cresce */
const cabe = () => campo.style.setProperty('--n', Math.max(6, campo.value.length || campo.placeholder.length));
const carrega = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => null); };
const marca = (id) => $$('#elenco button').forEach((b) => (b.dataset.nome === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));

async function chamar(p, dito) {
  const minha = ++vez, img = carrega(foto(p, 1));
  campo.value = p.nome; cabe(); campo.blur(); saida.textContent = ''; marca(p.id);
  await cortina.mover(0, 800); if (minha !== vez) return;
  const nova = await img; if (minha !== vez) return;
  palco.classList.add('achou');
  if (nova) { nova.alt = `${p.rotulo} ${p.nome}`; quadro.replaceChildren(nova); }
  saida.innerHTML = `<span>${dito ? `${esc(dito)}, este é o seu. ` : ''}${precoFrase(p)}.</span> <button type="button" class="bt bt--fio" data-ver="${p.id}">Ver ${esc(p.nome)}</button>`;
  return cortina.mover(1, 1500);
}

export async function abertura() {
  cortina = criarCortina($('#cortina'), { vazada: true, borda: .29 });
  // a foto ocupa o meio do palco; cada folha da cortina aberta fica com o que sobra
  const medir = () => { cortina.borda = Math.max(.02, (1 - quadro.offsetWidth / palco.offsetWidth) / 2 + .014); };
  new ResizeObserver(medir).observe(palco); medir(); cabe();
  $('#elenco').innerHTML = lista.map((p) => `<li><button type="button" data-nome="${p.id}">${esc(p.nome)}</button></li>`).join('');
  $('#elenco').addEventListener('click', (e) => { const b = e.target.closest('[data-nome]'); if (b) chamar(achar(b.dataset.nome)); });

  campo.addEventListener('focus', () => campo.select());
  campo.addEventListener('input', () => {
    palco.classList.remove('achou');
    cabe(); const r = parecidos(campo.value); marca(r[0]?.p.id);
    saida.textContent = r.length ? (r[0].g === 0 ? 'Tem, sim. Abra a cortina.' : `O mais parecido é ${r[0].p.nome}.`) : '';
  });
  $('#formNome').addEventListener('submit', (e) => {
    e.preventDefault(); const dito = campo.value.trim().split(/\s+/)[0].slice(0, 20), r = parecidos(dito);
    if (!dito) { campo.focus(); saida.textContent = 'Escreva o seu primeiro nome.'; return; }
    if (r.length) { chamar(r[0].p, r[0].g === 0 ? dito : ''); return; }
    saida.innerHTML = `<span>${esc(dito)} ainda não está na coleção do site.</span> <a class="bt bt--fio" target="_blank" rel="noopener" href="${zap(LOJAS[0].whatsapp, `Oi, Ludut! Meu nome é ${dito}. Já existe um calçado com o meu nome?`)}">Perguntar à loja</a>`;
  });
  const pausa = $('#pausa');
  const pinta = () => { pausa.textContent = cortina.parada ? 'Mover a cortina' : 'Parar a cortina'; };
  pausa.addEventListener('click', () => { cortina.parada = !cortina.parada; pinta(); document.dispatchEvent(new CustomEvent('ludut:pausa', { detail: cortina.parada })); });
  pinta();
  await carregamento(Promise.allSettled([$('img', quadro).decode(), document.fonts.ready]));
}
