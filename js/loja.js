/* Parede de calçados (filtrada por uma frase) e tela do produto. */
import { PRODUTOS, TIPOS, achar } from './produtos.js?v=12';
import { NUMEROS, LOJAS } from './config.js?v=12';
import { $, $$, esc, precoFrase, dinheiro, foto, semAcento, zap, calmo, avisar } from './util.js?v=12';
import { por } from './sacola.js?v=12';

const INICIO = 12;
const est = { tipo: 'todos', busca: '', ordem: 'loja', teto: 0, tudo: false };
const grade = $('#grade'), jan = $('#produto');

const cartao = (p) => `<li class="peca"><button type="button" data-ver="${p.id}">
  <img src="${foto(p, 1, true)}" srcset="${foto(p, 1, true)} 480w, ${foto(p, 1)} 960w" sizes="(max-width: 900px) 50vw, 25vw" alt="" width="480" height="640" loading="lazy" decoding="async">
  <span class="peca__texto"><span class="peca__nome">${esc(p.nome)}</span> <span>${precoFrase(p)}</span></span></button></li>`;

function filtrados() {
  const q = semAcento(est.busca).split(/\s+/).filter(Boolean);
  const l = PRODUTOS.filter((p) => (est.tipo === 'todos' || p.tipo === est.tipo) && (!est.teto || (p.preco != null && p.preco <= est.teto))
    && q.every((t) => semAcento(`${p.nome} ${p.rotulo} ${p.texto} ${p.cores.join(' ')} ${TIPOS.find((x) => x.id === p.tipo).nome}`).includes(t.replace(/s$/, ''))));
  const v = (p) => p.preco ?? Infinity;
  if (est.ordem === 'menor') l.sort((a, b) => (v(a) === v(b) ? 0 : v(a) - v(b)));
  if (est.ordem === 'maior') l.sort((a, b) => (b.preco ?? -1) - (a.preco ?? -1));
  if (est.ordem === 'nome') l.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  return l;
}
function pintar(anima = true) {
  const l = filtrados(), limpo = est.tipo === 'todos' && !est.busca && !est.teto && est.ordem === 'loja';
  const ver = limpo && !est.tudo ? l.slice(0, INICIO) : l;
  grade.innerHTML = ver.map(cartao).join('');
  $('#vazio').hidden = !!l.length; $('#maisBloco').hidden = ver.length === l.length;
  $('#conta').textContent = l.length === 1 ? '1 modelo' : `${l.length} modelos`;
  if (anima && !calmo.matches) grade.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 320, easing: 'ease' });
}
function filtrar(o) {
  Object.assign(est, { tipo: 'todos', busca: '', teto: 0, ordem: 'loja' }, o);
  $('#fTipo').value = est.tipo; $('#fTeto').value = est.teto; $('#fOrdem').value = est.ordem; $('#busca').value = est.busca;
  pintar(); $('#colecao').scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth' });
}

/* ---------- Tela do produto ---------- */
let origem = null, digita = 0;
const opcoes = (nome, titulo, itens, rot = (x) => x) => `<fieldset class="op"><legend>${titulo}</legend><div class="op__linha">${itens.map((x) => `<label><input type="radio" name="${nome}" value="${esc(x)}"${itens.length === 1 ? ' checked' : ''}><span>${esc(rot(x))}</span></label>`).join('')}</div></fieldset>`;

function montar(p) {
  const fotos = Array.from({ length: p.fotos }, (_, i) => i + 1);
  $('#produtoCorpo').innerHTML = `
    <div class="pj__fotos" tabindex="0" role="group" aria-label="Fotos de ${esc(p.nome)}">${fotos.map((i) => `<img src="${foto(p, i)}" alt="${esc(`${p.rotulo} ${p.nome}`)}${p.fotos > 1 ? `, foto ${i} de ${p.fotos}` : ''}" width="960" height="1280" decoding="async" style="background-image:url(${foto(p, i, true)})" ${i > 1 ? 'loading="lazy"' : ''}>`).join('')}</div>
    <form class="pj__dados" novalidate>
      <h2 id="produtoNome" style="--n:${Math.max(7, ...p.nome.split(' ').map((x) => x.length))}">${esc(p.nome)}</h2>
      <p class="pj__preco">${precoFrase(p)}</p>
      <p class="pj__texto">${esc(p.texto)}</p>
      ${p.valores ? opcoes('valor', 'Valor do cartão', p.valores, dinheiro) : ''}
      ${p.cores.length ? opcoes('cor', 'Cor', p.cores) : ''}
      ${p.notaCor ? `<p class="nota">${esc(p.notaCor)}</p>` : ''}
      ${!p.cores.length && p.notaCor ? '<label class="campo"><span>Cor que você quer (opcional)</span><input name="corLivre" maxlength="30" autocomplete="off"></label>' : ''}
      ${p.calca ? opcoes('numero', 'Seu número', NUMEROS) + '<p class="nota">A loja confirma se tem o seu número antes de fechar.</p>' : ''}
      <p class="erro" id="pjErro" role="alert"></p>
      <div class="pj__acoes"><button class="bt bt--ouro" type="submit">Colocar na sacola</button>
      <a class="elo" target="_blank" rel="noopener" href="${zap(LOJAS[0].whatsapp, `Oi, Ludut! Vi no site o modelo ${p.proprio ? `${p.rotulo} ` : ''}${p.nome} e queria saber mais.`)}">Perguntar no WhatsApp</a></div>
    </form>`;
  const form = $('form', jan);
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const d = new FormData(form), erro = $('#pjErro');
    const falta = p.valores && !d.get('valor') ? ['valor', 'Escolha o valor do cartão.'] : p.cores.length && !d.get('cor') ? ['cor', 'Escolha a cor.'] : p.calca && !d.get('numero') ? ['numero', 'Escolha o seu número.'] : null;
    if (falta) { erro.textContent = falta[1]; $(`input[name="${falta[0]}"]`, form).focus(); return; }
    por({ id: p.id, cor: d.get('cor') || (d.get('corLivre') || '').trim(), numero: d.get('numero') || '', valor: d.get('valor') ? +d.get('valor') : null });
    jan.close(); avisar(`${p.nome} foi para a sacola`);
  });
  form.addEventListener('change', () => { $('#pjErro').textContent = ''; });
}
function abrir(id, gatilho) {
  const p = achar(id); if (!p) return;
  origem = gatilho || document.activeElement;
  montar(p); if (!jan.open) jan.showModal(); $('#produtoCorpo').scrollTop = 0;
  document.dispatchEvent(new Event('ludut:janela'));
}

export function loja() {
  $('#fTipo').innerHTML = `<option value="todos">todos os modelos</option>${TIPOS.map((t) => `<option value="${t.id}">${t.nome.toLowerCase()}</option>`).join('')}`;
  pintar(false);
  $('#fTipo').addEventListener('change', (e) => { est.tipo = e.target.value; pintar(); });
  $('#fTeto').addEventListener('change', (e) => { est.teto = +e.target.value; pintar(); });
  $('#fOrdem').addEventListener('change', (e) => { est.ordem = e.target.value; pintar(); });
  $('#busca').addEventListener('input', (e) => { est.busca = e.target.value; clearTimeout(digita); digita = setTimeout(() => pintar(false), 140); });
  $('#verTudo').addEventListener('click', () => { est.tudo = true; pintar(false); $$('.peca button', grade)[INICIO]?.focus({ preventScroll: true }); });
  $('#limpar').addEventListener('click', () => filtrar({}));
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ver]'); if (b) { abrir(b.dataset.ver, b); return; }
    const f = e.target.closest('[data-filtro]'); if (f) { e.preventDefault(); filtrar(JSON.parse(f.dataset.filtro)); }
  });
  jan.addEventListener('close', () => { document.dispatchEvent(new Event('ludut:janela')); if (origem?.isConnected) origem.focus({ preventScroll: true }); });
}
