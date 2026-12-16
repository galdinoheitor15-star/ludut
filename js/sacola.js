/* Sacola em três passos: itens, como receber, conferir. O pedido sai pronto para o WhatsApp da loja. */
import { achar } from './produtos.js?v=9';
import { LOJAS } from './config.js?v=9';
import { $, $$, esc, dinheiro, foto, zap, calmo, EASE } from './util.js?v=9';

const CHAVE = 'ludut-sacola', jan = $('#sacola');
let itens = [], passo = 1, enviado = false;
const dados = { loja: '', como: 'retirar', nome: '', presente: false, recado: '' };
try { itens = (JSON.parse(localStorage.getItem(CHAVE)) || []).filter((i) => achar(i.id) && i.qtd > 0); } catch { itens = []; }

const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch { /* sem armazenamento, a sacola vale só nesta visita */ } };
const valor = (i) => { const p = achar(i.id); return p.valores ? i.valor : p.preco; };
const detalhe = (i) => [i.valor && dinheiro(i.valor), i.cor && `cor ${i.cor.toLowerCase()}`, i.numero && `número ${i.numero}`].filter(Boolean).join(', ');
const total = () => itens.reduce((s, i) => s + (valor(i) ?? 0) * i.qtd, 0);
const semPreco = () => itens.filter((i) => valor(i) == null).reduce((s, i) => s + i.qtd, 0);
const textoTotal = () => { const t = total(), n = semPreco(), c = n === 1 ? '1 peça sob consulta' : `${n} peças sob consulta`; return !n ? dinheiro(t) : t ? `${dinheiro(t)} e mais ${c}` : c; };

function contador(pulo) {
  const n = itens.reduce((s, i) => s + i.qtd, 0), b = $('#abreSacola');
  $('#sacolaN').textContent = n; b.setAttribute('aria-label', `Sacola, ${n} ${n === 1 ? 'item' : 'itens'}`); b.classList.toggle('cheia', n > 0);
  if (pulo && !calmo.matches) $('#sacolaN').animate([{ transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 400, easing: EASE });
}
export function por(n) {
  const igual = itens.find((i) => i.id === n.id && i.cor === n.cor && i.numero === n.numero && i.valor === n.valor);
  if (igual) igual.qtd++; else itens.push({ ...n, qtd: 1 });
  enviado = false; guarda(); contador(true);
}
export function mensagem() {
  const L = ['Oi, Ludut! Montei este pedido no site:', ''];
  itens.forEach((i) => { const p = achar(i.id), v = valor(i), d = detalhe({ ...i, valor: null }); L.push(`${i.qtd}x ${p.nome.toLowerCase().startsWith(p.rotulo.toLowerCase()) || p.tipo === 'acessorios' ? p.nome : `${p.rotulo} ${p.nome}`}${d ? ` (${d})` : ''}: ${v == null ? 'preço a consultar' : dinheiro(v * i.qtd)}`); });
  const l = LOJAS.find((x) => x.id === dados.loja);
  L.push('', `*Total: ${textoTotal()}*`, dados.como === 'retirar' ? `Quero retirar na loja de ${l.curto}.` : 'Quero combinar a entrega.');
  if (dados.presente) L.push('É para presente.');
  if (dados.recado) L.push(`Recado: ${dados.recado}`);
  L.push(`Meu nome: ${dados.nome}`, '', 'Podem confirmar número, cor e valor?');
  return L.join('\n');
}

const CABECA = { 1: 'Sua sacola', 2: 'Como você quer receber', 3: 'Confira e envie' };
function pintar(sentido = 0) {
  if (!itens.length) passo = 1;
  $('#sacolaTitulo').textContent = enviado ? 'Falta só enviar' : CABECA[passo];
  $('#passos').hidden = !itens.length || enviado;
  $$('#passos li').forEach((li, i) => { li.classList.toggle('feito', i + 1 < passo); if (i + 1 === passo) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
  const c = $('#sacolaCorpo');
  if (enviado) c.innerHTML = `<p>O WhatsApp abriu em outra aba com o seu pedido escrito. Toque em enviar por lá e a loja responde confirmando tudo.</p><div class="sc__pe"><a class="bt" id="reabre" target="_blank" rel="noopener">Abrir o WhatsApp de novo</a><button type="button" class="bt bt--fio" id="esvazia">Esvaziar a sacola</button></div>`;
  else if (!itens.length) c.innerHTML = '<p>Ainda não tem nada aqui. Escolha um modelo na coleção e toque em "Colocar na sacola".</p><div class="sc__pe"><button type="button" class="bt" data-fecha>Ver a coleção</button></div>';
  else if (passo === 1) c.innerHTML = `<ul class="sc__itens">${itens.map((i, k) => { const p = achar(i.id), v = valor(i); return `<li><img src="${foto(p, 1, true)}" alt="" width="480" height="640"><div><p class="sc__nome">${esc(p.nome)}</p><p class="nota">${esc(detalhe(i) || p.rotulo)}</p><p>${v == null ? 'Sob consulta' : dinheiro(v * i.qtd)}</p></div>
      <div class="qtd"><button type="button" data-menos="${k}" aria-label="${i.qtd > 1 ? 'Tirar um' : 'Remover'} ${esc(p.nome)}">−</button><span aria-live="polite">${i.qtd}</span><button type="button" data-mais="${k}" aria-label="Mais um ${esc(p.nome)}">+</button></div></li>`; }).join('')}</ul>
      <div class="sc__pe"><p class="sc__total"><span>Total</span><strong>${textoTotal()}</strong></p><button type="button" class="bt" data-vai="2">Continuar</button></div>`;
  else if (passo === 2) c.innerHTML = `<form id="formReceber" novalidate>
      <fieldset class="op op--blocos"><legend>Recebimento</legend>
        ${LOJAS.map((l) => `<label><input type="radio" name="destino" value="${l.id}" ${dados.como === 'retirar' && dados.loja === l.id ? 'checked' : ''}><span><b>Retirar em ${esc(l.curto)}</b><small>${esc(l.endereco)}</small></span></label>`).join('')}
        <label><input type="radio" name="destino" value="entrega" ${dados.como === 'entrega' ? 'checked' : ''}><span><b>Combinar a entrega</b><small>A loja informa prazo e valor no WhatsApp</small></span></label></fieldset>
      <label class="campo"><span>Seu nome</span><input name="nome" autocomplete="given-name" maxlength="60" value="${esc(dados.nome)}" required></label>
      <label class="marca"><input type="checkbox" name="presente" ${dados.presente ? 'checked' : ''}><span>É para presente</span></label>
      <label class="campo"><span>Recado para a loja (opcional)</span><textarea name="recado" rows="2" maxlength="300">${esc(dados.recado)}</textarea></label>
      <p class="erro" id="scErro" role="alert"></p>
      <div class="sc__pe"><button class="bt" type="submit">Conferir o pedido</button><button type="button" class="bt bt--fio" data-vai="1">Voltar</button></div></form>`;
  else c.innerHTML = `<p>O pedido vai para a loja assim:</p><pre class="recibo">${esc(mensagem().replace(/\*/g, ''))}</pre>
      <p class="nota">Nada é cobrado aqui. O pagamento é combinado com a loja.</p>
      <div class="sc__pe"><a class="bt" id="envia" target="_blank" rel="noopener">Enviar pelo WhatsApp</a><button type="button" class="bt bt--fio" data-vai="2">Voltar</button></div>`;
  const link = $('#envia') || $('#reabre'); if (link) link.href = zap(destino(), mensagem());
  if (sentido && !calmo.matches) c.animate([{ opacity: 0, transform: `translateX(${24 * sentido}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE });
}
/* Pedido com entrega vai para o WhatsApp de Vitória (confirmar com a loja quem atende entregas) */
const destino = () => (LOJAS.find((l) => dados.como === 'retirar' && l.id === dados.loja) || LOJAS[0]).whatsapp;
function ir(n) { const s = n > passo ? 1 : -1; passo = n; pintar(s); $('#sacolaTitulo').focus(); jan.scrollTop = 0; }
function leForm() { const f = $('#formReceber'); if (!f) return; const d = new FormData(f), dest = d.get('destino'); Object.assign(dados, { como: dest === 'entrega' ? 'entrega' : 'retirar', loja: dest && dest !== 'entrega' ? dest : '', nome: d.get('nome').trim(), presente: !!d.get('presente'), recado: d.get('recado').trim() }); return dest; }

export function sacola() {
  contador();
  $('#abreSacola').addEventListener('click', () => { passo = 1; pintar(); jan.showModal(); document.dispatchEvent(new Event('ludut:janela')); });
  jan.addEventListener('close', () => { leForm(); document.dispatchEvent(new Event('ludut:janela')); });
  jan.addEventListener('click', (e) => {
    const t = e.target.closest('button,a'); if (!t) return;
    if (t.dataset.mais || t.dataset.menos) {
      const k = +(t.dataset.mais ?? t.dataset.menos), mais = t.dataset.mais != null;
      itens[k].qtd += mais ? 1 : -1; if (itens[k].qtd < 1) itens.splice(k, 1);
      guarda(); contador(); pintar(); ($(`[data-${mais ? 'mais' : 'menos'}="${k}"]`, jan) || $('#sacolaTitulo')).focus();
    } else if (t.dataset.vai) { leForm(); ir(+t.dataset.vai); }
    else if (t.hasAttribute('data-fecha')) { jan.close(); $('#colecao').scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth' }); }
    else if (t.id === 'envia') setTimeout(() => { enviado = true; pintar(); $('#sacolaTitulo').focus(); }, 300);
    else if (t.id === 'esvazia') { itens = []; enviado = false; guarda(); contador(); pintar(); $('#sacolaTitulo').focus(); }
  });
  jan.addEventListener('submit', (e) => {
    e.preventDefault(); const dest = leForm(), erro = $('#scErro');
    if (!dest) { erro.textContent = 'Escolha onde quer receber.'; $('[name=destino]', jan).focus(); return; }
    if (dados.nome.length < 2) { erro.textContent = 'Escreva o seu nome.'; $('[name=nome]', jan).focus(); return; }
    ir(3);
  });
}
