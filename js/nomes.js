/* A chamada: todos os nomes da coleção. Digitar o próprio nome acende os parecidos. */
import { PRODUTOS } from './produtos.js?v=9';
import { LOJAS } from './config.js?v=9';
import { $, $$, esc, foto, semAcento, zap, calmo } from './util.js?v=9';

const lista = PRODUTOS.filter((p) => p.proprio).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

/* Sabrina = Sabrynna, Tamires = Thamires: compara pelo som da escrita */
const som = (s) => semAcento(s).replace(/[^a-z]/g, '').replace(/ph/g, 'f').replace(/([bcdgkprtlm])h/g, '$1').replace(/y/g, 'i').replace(/w/g, 'v').replace(/k|q|c(?=[aou])/g, 'k').replace(/z/g, 's').replace(/(.)\1+/g, '$1');
function distancia(a, b) {
  let l = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); l = n; }
  return l[b.length];
}
export function parecidos(texto) {
  const q = som(texto.trim().split(/\s+/)[0] || ''); if (!q) return null;
  return lista.map((p) => {
    const n = som(p.nome);
    if (n === q) return { p, g: 0 };
    if (n.startsWith(q)) return { p, g: 1 };
    const d = distancia(n, q);
    if (q.length >= 4 && d <= (q.length > 5 ? 2 : 1) && n[0] === q[0]) return { p, g: 1 + d };
    return null;
  }).filter(Boolean).sort((a, b) => a.g - b.g);
}

export function nomes() {
  const chamada = $('#chamada'), campo = $('#seuNome'), saida = $('#seuNomeSaida');
  chamada.innerHTML = lista.map((p) => `<li><button type="button" data-ver="${p.id}" aria-label="${esc(`${p.rotulo} ${p.nome}`)}">${esc(p.nome)}</button></li>`).join(' ');
  const bts = $$('button', chamada);

  campo.addEventListener('input', () => {
    const r = parecidos(campo.value), dito = campo.value.trim().split(/\s+/)[0].slice(0, 24);
    chamada.classList.toggle('filtra', !!r?.length);
    const ids = new Set(r?.map((x) => x.p.id));
    bts.forEach((b) => b.classList.toggle('acende', ids.has(b.dataset.ver)));
    if (!r) { saida.textContent = ''; return; }
    if (r.length && r[0].g === 0) saida.innerHTML = `Tem, sim: <button type="button" class="elo" data-ver="${r[0].p.id}">${esc(r[0].p.rotulo)} ${esc(r[0].p.nome)}</button>`;
    else if (r.length) saida.textContent = r.length > 1 ? `${r.length} nomes parecidos com o seu.` : `${r[0].p.nome} é o mais parecido com o seu.`;
    else if (dito.length > 2) saida.innerHTML = `${esc(dito)} ainda não está nesta lista. <a class="elo" target="_blank" rel="noopener" href="${zap(LOJAS[0].whatsapp, `Oi, Ludut! Meu nome é ${dito}. Já existe um calçado com o meu nome?`)}">Pergunte à loja</a>`;
    else saida.textContent = '';
  });
  $('#formNome').addEventListener('submit', (e) => { e.preventDefault(); const r = parecidos(campo.value); if (r?.length) bts.find((b) => b.dataset.ver === r[0].p.id).click(); });

  // a foto do calçado acompanha o mouse
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const espia = $('#espia'); let x = 0, y = 0, ax = 0, ay = 0, q = 0, vivo = false;
  const anda = () => {
    ax += (x - ax) * .16; ay += (y - ay) * .16;
    espia.style.transform = `translate(${ax}px,${ay}px) rotate(${Math.max(-8, Math.min(8, (x - ax) * .06))}deg)`;
    q = vivo || Math.abs(x - ax) > .5 ? requestAnimationFrame(anda) : 0;
  };
  const alvo = (e) => { x = Math.min(innerWidth - 250, e.clientX + 28); y = Math.max(90, Math.min(innerHeight - 320, e.clientY - 150)); };
  bts.forEach((b) => {
    b.addEventListener('pointerenter', (e) => { const p = lista.find((l) => l.id === b.dataset.ver); espia.innerHTML = `<img src="${foto(p, 1, true)}" alt="" width="480" height="640">`; alvo(e); if (!vivo) { ax = x; ay = y; } vivo = true; espia.classList.add('ver'); if (calmo.matches) espia.style.transform = `translate(${x}px,${y}px)`; else if (!q) q = requestAnimationFrame(anda); });
    b.addEventListener('pointerleave', () => { vivo = false; espia.classList.remove('ver'); });
  });
  if (!calmo.matches) chamada.addEventListener('pointermove', alvo);
  document.addEventListener('ludut:janela', () => { vivo = false; espia.classList.remove('ver'); });
}
