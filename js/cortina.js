/* Liga um <canvas> à cortina de veludo (veludo.js) e a conversa entre os dois.
   Sem WebGL, o canvas sai e fica o fundo em CSS. */
import { calmo } from './util.js?v=12';

export function criarCortina(canvas, { borda = .07, aberta = 0, luz = 1, vazada = false } = {}) {
  const v = { aberta, luz, borda, x: .5, y: .5, parada: calmo.matches };
  let manda = () => {}, visivel = true, fimMover = null, fila = null, aoProntar; const c = { pronta: new Promise((r) => { aoProntar = r; }) };
  // mudanças do mesmo instante viajam juntas
  const muda = (o) => { if (!fila) { fila = {}; queueMicrotask(() => { const f = fila; fila = null; manda({ muda: f }); }); } Object.assign(fila, o); };
  for (const k of Object.keys(v)) Object.defineProperty(c, k, { get: () => v[k], set: (x) => { if (v[k] !== x) { v[k] = x; muda({ [k]: x }); } } });

  const ouve = (x) => {
    if (x === 'pronta') { canvas.classList.add('pronta'); aoProntar(); }
    if (x === 'falhou') { canvas.remove(); manda = () => {}; aoProntar(); fimMover?.(); }
    if (x === 'fim') fimMover?.();
  };
  const inicial = { ...v, w: canvas.offsetWidth, h: canvas.offsetHeight };
  const naPagina = async () => { const { motor } = await import('./veludo.js?v=12'); const m = motor(canvas, vazada, ouve); manda = (d) => { if (d.muda) m.muda(d.muda); if (d.mover) m.mover(...d.mover); }; manda({ muda: { ...inicial, ...v } }); };
  if (canvas.transferControlToOffscreen && window.Worker) {
    const w = new Worker(new URL('./veludo.js?v=12', import.meta.url), { type: 'module' });
    w.onmessage = (e) => ouve(e.data); w.onerror = () => ouve('falhou');
    const fora = canvas.transferControlToOffscreen();
    manda = (d) => w.postMessage(d); w.postMessage({ canvas: fora, vazada, muda: inicial }, [fora]);
  } else naPagina().catch(() => ouve('falhou'));

  const corre = () => muda({ corre: visivel && !document.hidden && !document.querySelector('dialog[open]') });
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; corre(); }).observe(canvas);
  new ResizeObserver(() => muda({ w: canvas.offsetWidth, h: canvas.offsetHeight })).observe(canvas);
  document.addEventListener('visibilitychange', corre); document.addEventListener('ludut:janela', corre);

  c.mover = (para, ms = 2400) => {
    if (calmo.matches) { c.aberta = para; return Promise.resolve(); }
    // se a aba estiver escondida nada anima: o prazo garante o fim
    return new Promise((r) => { const prazo = setTimeout(() => fimMover?.(), ms + 600); fimMover = () => { clearTimeout(prazo); fimMover = null; v.aberta = para; muda({ aberta: para }); r(); }; manda({ mover: [para, ms] }); });
  };
  return c;
}
