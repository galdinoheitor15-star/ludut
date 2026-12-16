/* Catálogo (busca, filtros, grade) e janela do produto. */
import { PRODUTOS, TIPOS, achar } from './produtos.js?v=9';
import { NUMEROS, LOJAS } from './config.js?v=9';
import { $, $$, esc, preco, dinheiro, foto, semAcento, zap, calmo, avisar } from './util.js?v=9';
import { por } from './sacola.js?v=9';

const INICIO = 10;
const est = { tipo: 'todos', busca: '', ordem: 'loja', ate100: false, tudo: false };
const grade = $('#grade'), jan = $('#produto');

const cartao = (p, grande) => `<li class="peca${grande ? ' peca--grande' : ''}"><button type="button" data-ver="${p.id}">
  <span class="peca__foto"><img src="${foto(p, 1, !grande)}" alt="${esc(`${p.rotulo} ${p.nome}`)}" width="480" height="640" loading="lazy" decoding="async">${p.fotos > 1 ? `<img class="peca__outra" data-src="${foto(p, 2, !grande)}" alt="" width="480" height="640" decoding="async">` : ''}</span>
  <span class="peca__nome">${esc(p.nome)}</span><span class="peca__dados"><span>${esc(p.rotulo)}</span><span>${preco(p)}</span></span></button></li>`;

function filtrados() {
  const q = semAcento(est.busca).split(/\s+/).filter(Boolean);
  let l = PRODUTOS.filter((p) => (est.tipo === 'todos' || p.tipo === est.tipo) && (!est.ate100 || (p.preco != null && p.preco <= 100))
    && q.every((t) => semAcento(`${p.nome} ${p.rotulo} ${p.texto} ${p.cores.join(' ')} ${TIPOS.find((x) => x.id === p.tipo).nome}`).includes(t.replace(/s$/, ''))));
  const v = (p) => p.preco ?? Infinity;
  if (est.ordem === 'menor') l = [...l].sort((a, b) => (v(a) === v(b) ? 0 : v(a) - v(b)));
  if (est.ordem === 'maior') l = [...l].sort((a, b) => (b.preco ?? -1) - (a.preco ?? -1));
  if (est.ordem === 'nome') l = [...l].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  return l;
}
export function pintar(anima = true) {
  const l = filtrados(), limpo = est.tipo === 'todos' && !est.busca && !est.ate100 && est.ordem === 'loja';
  const ver = limpo && !est.tudo ? l.slice(0, INICIO) : l;
  grade.innerHTML = ver.map((p) => cartao(p, limpo && p.forma === 'grande')).join('');
  $('#vazio').hidden = !!l.length;
  $('#maisBloco').hidden = ver.length === l.length;
  $('#conta').textContent = l.length === 1 ? '1 modelo' : `${l.length} modelos`;
  $$('#tipos button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tipo === est.tipo));
  $('#ate100').setAttribute('aria-pressed', est.ate100);
  if (anima && !calmo.matches) $$('.peca', grade).slice(0, 12).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 30, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' }));
}
export function filtrar(o) { Object.assign(est, { tipo: 'todos', busca: '', ate100: false, ordem: 'loja' }, o); $('#busca').value = est.busca; $('#ordem').value = est.ordem; pintar(); $('#colecao').scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth' }); }

/* ---------- Janela do produto ---------- */
let origem = null;
const opcoes = (nome, titulo, itens, rot = (x) => x) => `<fieldset class="op"><legend>${titulo}</legend><div class="op__linha">${itens.map((x) => `<label><input type="radio" name="${nome}" value="${esc(x)}"${itens.length === 1 ? ' checked' : ''}><span>${esc(rot(x))}</span></label>`).join('')}</div></fieldset>`;

function montar(p) {
  const fotos = Array.from({ length: p.fotos }, (_, i) => i + 1);
  $('#produtoCorpo').innerHTML = `
    <div class="pj__fotos"><div class="pj__trilho" tabindex="${p.fotos > 1 ? 0 : -1}" aria-label="Fotos">${fotos.map((i) => `<img src="${foto(p, i)}" alt="${esc(`${p.rotulo} ${p.nome}`)}${p.fotos > 1 ? `, foto ${i} de ${p.fotos}` : ''}" width="960" height="1280" decoding="async" style="background-image:url(${foto(p, i, true)})" ${i > 1 ? 'loading="lazy"' : ''}>`).join('')}</div>
    ${p.fotos > 1 ? `<div class="pj__minis">${fotos.map((i) => `<button type="button" data-foto="${i - 1}" aria-label="Ver foto ${i}" ${i === 1 ? 'aria-current="true"' : ''}><img src="${foto(p, i, true)}" alt="" width="480" height="640"></button>`).join('')}</div>` : ''}</div>
    <form class="pj__dados" novalidate>
      <h2 id="produtoNome">${esc(p.nome)}</h2>
      <p class="pj__rotulo">${esc(p.rotulo)}</p>
      <p class="pj__preco">${preco(p)}</p>
      <p>${esc(p.texto)}</p>
      ${p.valores ? opcoes('valor', 'Valor do cartão', p.valores, dinheiro) : ''}
      ${p.cores.length ? opcoes('cor', 'Cor', p.cores) : ''}
      ${p.notaCor ? `<p class="nota">${esc(p.notaCor)}</p>` : ''}
      ${!p.cores.length && p.notaCor ? '<label class="campo"><span>Cor que você quer (opcional)</span><input name="corLivre" maxlength="30" autocomplete="off"></label>' : ''}
      ${p.calca ? opcoes('numero', 'Seu número', NUMEROS) + '<p class="nota">A loja confirma se tem o seu número antes de fechar.</p>' : ''}
      <p class="erro" id="pjErro" role="alert"></p>
      <div class="pj__acoes"><button class="bt" type="submit">Colocar na sacola</button>
      <a class="bt bt--fio" target="_blank" rel="noopener" href="${zap(LOJAS[0].whatsapp, `Oi, Ludut! Vi no site o modelo ${p.rotulo} ${p.nome} e queria saber mais.`)}">Perguntar no WhatsApp</a></div>
    </form>`;
  const tr = $('.pj__trilho', jan);
  $$('[data-foto]', jan).forEach((b) => b.addEventListener('click', () => tr.scrollTo({ left: tr.clientWidth * b.dataset.foto, behavior: calmo.matches ? 'auto' : 'smooth' })));
  tr.addEventListener('scroll', () => { const i = Math.round(tr.scrollLeft / tr.clientWidth); $$('[data-foto]', jan).forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); }, { passive: true });
  $('form', jan).addEventListener('submit', (e) => {
    e.preventDefault(); const d = new FormData(e.target), erro = $('#pjErro');
    const falta = p.valores && !d.get('valor') ? ['valor', 'Escolha o valor do cartão.'] : p.cores.length && !d.get('cor') ? ['cor', 'Escolha a cor.'] : p.calca && !d.get('numero') ? ['numero', 'Escolha o seu número.'] : null;
    if (falta) { erro.textContent = falta[1]; $(`input[name="${falta[0]}"]`, jan).focus(); return; }
    por({ id: p.id, cor: d.get('cor') || (d.get('corLivre') || '').trim(), numero: d.get('numero') || '', valor: d.get('valor') ? +d.get('valor') : null });
    jan.close(); avisar(`${p.nome} foi para a sacola`);
  });
  $('form', jan).addEventListener('change', () => { $('#pjErro').textContent = ''; });
}

export function abrir(id, gatilho) {
  const p = achar(id); if (!p) return;
  origem = gatilho || document.activeElement;
  montar(p); if (!jan.open) jan.showModal(); $('.pj__dados', jan).scrollTop = 0; jan.scrollTop = 0;
  document.dispatchEvent(new Event('ludut:janela'));
}

let digita = 0;
export function loja() {
  $('#tipos').innerHTML = [{ id: 'todos', nome: 'Todos' }, ...TIPOS].map((t) => `<button type="button" data-tipo="${t.id}">${t.nome}</button>`).join('');
  pintar(false);
  $('#tipos').addEventListener('click', (e) => { const b = e.target.closest('[data-tipo]'); if (b) { est.tipo = b.dataset.tipo; pintar(); } });
  $('#ate100').addEventListener('click', () => { est.ate100 = !est.ate100; pintar(); });
  $('#busca').addEventListener('input', (e) => { est.busca = e.target.value; clearTimeout(digita); digita = setTimeout(() => pintar(false), 140); });
  $('#ordem').addEventListener('change', (e) => { est.ordem = e.target.value; pintar(); });
  $('#verTudo').addEventListener('click', () => { est.tudo = true; const n = INICIO; pintar(false); $$('.peca button', grade)[n]?.focus({ preventScroll: true }); });
  $('#limpar').addEventListener('click', () => { filtrar({}); });
  // ao apontar para um cartão, a foto grande já vem vindo
  grade.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-ver]'); if (b && !b.dataset.pre) { b.dataset.pre = 1; new Image().src = foto(achar(b.dataset.ver), 1); } });
  // a segunda foto só é baixada quando o mouse chega
  grade.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const o = e.target.closest('.peca')?.querySelector('.peca__outra[data-src]'); if (o) { o.src = o.dataset.src; delete o.dataset.src; } });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ver]'); if (b) return abrir(b.dataset.ver, b);
    const f = e.target.closest('[data-filtro]'); if (f) { e.preventDefault(); filtrar(JSON.parse(f.dataset.filtro)); }
  });
  jan.addEventListener('close', () => { document.dispatchEvent(new Event('ludut:janela')); if (origem?.isConnected) origem.focus({ preventScroll: true }); });
}
