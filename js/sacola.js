/* Sacola numa tela só: de um lado as peças, do outro como receber e a mensagem que vai
   para o WhatsApp da loja, escrita ao vivo. */
import { achar } from './produtos.js?v=12';
import { LOJAS } from './config.js?v=12';
import { $, esc, dinheiro, foto, zap, calmo, EASE } from './util.js?v=12';

const CHAVE = 'ludut-sacola', jan = $('#sacola'), form = $('#formPedido');
let itens = [];
try { itens = (JSON.parse(localStorage.getItem(CHAVE)) || []).filter((i) => achar(i.id) && i.qtd > 0); } catch { itens = []; }

const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch { /* sem armazenamento, a sacola vale só nesta visita */ } };
const valor = (i) => { const p = achar(i.id); return p.valores ? i.valor : p.preco; };
const detalhe = (i) => [i.cor && `cor ${i.cor.toLowerCase()}`, i.numero && `número ${i.numero}`].filter(Boolean).join(', ');
const total = () => itens.reduce((s, i) => s + (valor(i) ?? 0) * i.qtd, 0);
const semPreco = () => itens.filter((i) => valor(i) == null).reduce((s, i) => s + i.qtd, 0);
const textoTotal = () => { const t = total(), n = semPreco(), c = n === 1 ? '1 peça sob consulta' : `${n} peças sob consulta`; return !n ? dinheiro(t) : t ? `${dinheiro(t)} e mais ${c}` : c; };
const dados = () => { const d = new FormData(form), dest = d.get('destino') || ''; return { dest, loja: LOJAS.find((l) => l.id === dest), nome: (d.get('nome') || '').trim(), presente: !!d.get('presente'), recado: (d.get('recado') || '').trim() }; };

function contador(pulo) {
  const n = itens.reduce((s, i) => s + i.qtd, 0), b = $('#abreSacola');
  $('#sacolaN').textContent = n; b.setAttribute('aria-label', `Sacola, ${n} ${n === 1 ? 'item' : 'itens'}`); b.classList.toggle('cheia', n > 0);
  if (pulo && !calmo.matches) $('#sacolaN').animate([{ transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 400, easing: EASE });
}
export function por(n) {
  const igual = itens.find((i) => i.id === n.id && i.cor === n.cor && i.numero === n.numero && i.valor === n.valor);
  if (igual) igual.qtd++; else itens.push({ ...n, qtd: 1 });
  guarda(); contador(true);
}
function mensagem() {
  const d = dados(), L = ['Oi, Ludut! Montei este pedido no site:', ''];
  itens.forEach((i) => { const p = achar(i.id), v = valor(i), x = detalhe(i); L.push(`${i.qtd}x ${p.proprio ? `${p.rotulo} ${p.nome}` : p.nome}${x ? ` (${x})` : ''}: ${v == null ? 'preço a consultar' : dinheiro(v * i.qtd)}`); });
  L.push('', `*Total: ${textoTotal()}*`);
  if (d.loja) L.push(`Quero retirar na loja de ${d.loja.curto}.`); else if (d.dest) L.push('Quero combinar a entrega.');
  if (d.presente) L.push('É para presente.');
  if (d.recado) L.push(`Recado: ${d.recado}`);
  if (d.nome) L.push(`Meu nome: ${d.nome}`);
  L.push('', 'Podem confirmar número, cor e valor?');
  return L.join('\n');
}
/* Pedido com entrega vai para o WhatsApp de Vitória (confirmar com a loja quem atende entregas) */
const link = () => zap((dados().loja || LOJAS[0]).whatsapp, mensagem());

function pintarRecado() { $('#recibo').textContent = mensagem().replace(/\*/g, ''); $('#scErro').textContent = ''; }
function pintar() {
  form.hidden = !itens.length; $('#sacolaVazia').hidden = !!itens.length; $('.sc').classList.toggle('sc--vazia', !itens.length);
  $('#sacolaItens').innerHTML = itens.map((i, k) => { const p = achar(i.id), v = valor(i); return `<li><img src="${foto(p, 1, true)}" alt="" width="480" height="640"><div><p class="sc__nome">${esc(p.nome)}</p><p>${esc(detalhe(i) || p.rotulo)}</p><p><b>${v == null ? 'Sob consulta' : dinheiro(v * i.qtd)}</b></p>
    <div class="qtd"><button type="button" data-menos="${k}" aria-label="${i.qtd > 1 ? 'Tirar um' : 'Remover'} ${esc(p.nome)}">−</button><span aria-live="polite">${i.qtd}</span><button type="button" data-mais="${k}" aria-label="Mais um ${esc(p.nome)}">+</button></div></div></li>`; }).join('');
  $('#sacolaTotal').textContent = itens.length ? textoTotal() : ''; pintarRecado();
}

export function sacola() {
  contador();
  $('#destinos').innerHTML = LOJAS.map((l) => `<label><input type="radio" name="destino" value="${l.id}"><span><b>Retirar em ${esc(l.curto)}</b><small>${esc(l.endereco)}</small></span></label>`).join('')
    + '<label><input type="radio" name="destino" value="entrega"><span><b>Combinar a entrega</b><small>A loja informa prazo e valor</small></span></label>';
  $('#abreSacola').addEventListener('click', () => { $('#enviado').hidden = true; pintar(); jan.showModal(); $('#sacolaTitulo').focus(); document.dispatchEvent(new Event('ludut:janela')); });
  jan.addEventListener('close', () => document.dispatchEvent(new Event('ludut:janela')));
  form.addEventListener('input', pintarRecado);
  jan.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.mais || t.dataset.menos) {
      const mais = t.dataset.mais != null, k = +(mais ? t.dataset.mais : t.dataset.menos);
      itens[k].qtd += mais ? 1 : -1; if (itens[k].qtd < 1) itens.splice(k, 1);
      guarda(); contador(); pintar(); ($(`[data-${mais ? 'mais' : 'menos'}="${k}"]`, jan) || $('#sacolaTitulo')).focus();
    } else if (t.id === 'verColecao') { jan.close(); $('#colecao').scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth' }); }
    else if (t.id === 'esvazia') { itens = []; guarda(); contador(); $('#enviado').hidden = true; pintar(); $('#sacolaTitulo').focus(); }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const d = dados(), erro = $('#scErro');
    if (!d.dest) { erro.textContent = 'Escolha onde quer receber.'; $('[name=destino]', form).focus(); return; }
    if (d.nome.length < 2) { erro.textContent = 'Escreva o seu nome.'; $('[name=nome]', form).focus(); return; }
    $('#reabre').href = link(); $('#enviado').hidden = false; $('#enviado').scrollIntoView({ block: 'nearest' });
    open(link(), '_blank', 'noopener');
  });
}
