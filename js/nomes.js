/* Nomes da coleção e a busca pelo nome da cliente. */
import { PRODUTOS } from './produtos.js?v=12';
import { semAcento } from './util.js?v=12';

export const lista = PRODUTOS.filter((p) => p.proprio).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

/* Sabrina = Sabrynna, Tamires = Thamires: compara pelo som da escrita */
const som = (s) => semAcento(s).replace(/[^a-z]/g, '').replace(/ph/g, 'f').replace(/([bcdgkprtlm])h/g, '$1').replace(/y/g, 'i').replace(/w/g, 'v').replace(/k|q|c(?=[aou])/g, 'k').replace(/z/g, 's').replace(/(.)\1+/g, '$1');
function distancia(a, b) {
  let l = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(l[j] + 1, n[j - 1] + 1, l[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); l = n; }
  return l[b.length];
}
/* Do mais parecido para o menos; g = 0 é o mesmo nome */
export function parecidos(texto) {
  const q = som(texto.trim().split(/\s+/)[0] || ''); if (!q) return [];
  return lista.map((p) => {
    const n = som(p.nome), d = distancia(n, q);
    if (n === q) return { p, g: 0 };
    if (n.startsWith(q)) return { p, g: 1 };
    return q.length >= 4 && n[0] === q[0] && d <= (q.length > 5 ? 2 : 1) ? { p, g: 1 + d } : null;
  }).filter(Boolean).sort((a, b) => a.g - b.g);
}
