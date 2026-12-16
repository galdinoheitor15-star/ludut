import { LOJAS, AVALIACOES } from './config.js?v=9';
import { $, $$, esc, zap, horarioDe } from './util.js?v=9';
import { abertura } from './abertura.js?v=9';
import { nomes } from './nomes.js?v=9';
import { loja } from './loja.js?v=9';
import { sacola } from './sacola.js?v=9';
import { movimento } from './movimento.js?v=9';

$('#lojasLista').innerHTML = LOJAS.map((l) => {
  const h = horarioDe(l);
  return `<article class="loja"><div class="loja__foto" data-abre><img src="${l.foto}" alt="${esc(l.alt)}" width="${l.id === 'recife' ? '720" height="1280' : '1080" height="1917'}" loading="lazy" decoding="async"></div>
    <div class="loja__dados"><h3>${esc(l.nome)}</h3><p class="loja__estado${h.aberta ? ' aberta' : ''}">${esc(h.estado)}</p>
    <address>${esc(l.endereco)}<br>${esc(l.bairro)}</address>
    ${h.linhas ? `<dl><div class="dl__t"><dt>${h.titulo}</dt></div>${h.linhas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}
    <p class="loja__acoes"><a class="bt" target="_blank" rel="noopener" href="${zap(l.whatsapp, 'Oi, Ludut! Vim pelo site.')}">WhatsApp ${l.fone}</a><a class="elo" target="_blank" rel="noopener" href="${l.mapa}">Como chegar</a></p></div></article>`;
}).join('');
$('#falas').innerHTML = AVALIACOES.map((a) => `<figure><blockquote>${esc(a.t)}</blockquote><figcaption>${esc(a.n)}, loja de ${esc(a.l)}</figcaption></figure>`).join('');

// janelas: fechar no X e no fundo
$$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }));
// menu do celular
const menu = $('#menu');
$('#abreMenu').addEventListener('click', () => { menu.showModal(); document.dispatchEvent(new Event('ludut:janela')); });
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.close(); });
menu.addEventListener('close', () => document.dispatchEvent(new Event('ludut:janela')));

sacola(); loja(); nomes(); movimento();
abertura().catch((e) => { console.error(e); document.documentElement.classList.remove('carregando'); $('#carga')?.remove(); });
