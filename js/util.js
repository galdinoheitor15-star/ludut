import { FERIADOS } from './config.js?v=12';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const dinheiro = (v) => BRL.format(v);
export const preco = (p) => (p.preco == null ? 'Preço sob consulta' : p.valores ? `${p.valores.map(dinheiro).join(' ou ')}` : dinheiro(p.preco));
/* "Tamanco, R$ 199,99" ou "Tamanco, preço sob consulta"; o rótulo só entra quando o nome não diz o tipo */
export const precoFrase = (p) => (p.proprio ? `${p.rotulo}, ${preco(p).replace('Preço', 'preço')}` : preco(p));
export const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const zap = (fone, texto) => `https://wa.me/${fone}?text=${encodeURIComponent(texto)}`;
export const foto = (p, i = 1, mini = false) => `img/produtos/${p.id}-${i}${mini ? '-p' : ''}.webp`;
export const calmo = matchMedia('(prefers-reduced-motion: reduce)');
export const EASE = 'cubic-bezier(.23,1,.32,1)';
export const EASE_IO = 'cubic-bezier(.77,0,.175,1)';
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* Hora de Pernambuco (UTC-3) em qualquer fuso; ler com getUTC* */
const agora = () => new Date(Date.now() - 3 * 36e5);
export function horarioDe(loja) {
  const d = agora(), iso = d.toISOString().slice(0, 10), dez = iso.startsWith('2026-12');
  const linhas = dez ? loja.textoDezembro : loja.textoNormal, grade = dez ? loja.dezembro : loja.normal;
  const titulo = dez ? 'Horário de dezembro' : 'Horário';
  if (!grade) return { titulo, linhas: null, estado: 'Confirme o horário no WhatsApp' };
  if (FERIADOS.includes(iso.slice(5))) return { titulo, linhas, estado: 'Dia de festa: confirme o horário no WhatsApp' };
  const h = d.getUTCHours() + d.getUTCMinutes() / 60, hoje = d.getUTCDay() ? grade[d.getUTCDay()] : grade.domingos?.[iso];
  if (hoje && h >= hoje[0] && h < hoje[1]) return { titulo, linhas, aberta: true, estado: `Aberta agora, até ${hoje[1]}h` };
  return { titulo, linhas, estado: hoje && h < hoje[0] ? `Fechada agora, abre hoje às ${hoje[0]}h` : 'Fechada agora' };
}

let avisoT;
export function avisar(msg) {
  let el = $('#aviso');
  ($('dialog[open]') || document.body).append(el);
  el.textContent = msg; el.classList.add('ver');
  clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('ver'), 2600);
}
