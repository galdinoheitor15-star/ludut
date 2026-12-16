/* Motor da cortina de veludo. Roda dentro de um Worker (a página não espera por ele) ou,
   em navegador antigo, na própria página. Custo sob controle: resolução limitada (o veludo
   é macio, não perde nada), balanço parado a 30 quadros e compilação sem travar. */
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 R; uniform float T, O, N, I, B, V; uniform vec2 L;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float fase(float s, float y, float n){
  return s*n*6.2832 + .9*sin(s*n*2.1+1.3) + .5*sin(s*n*4.7+.4)
       + .22*sin(y*2.4+s*9.+T*.45) + .07*sin(y*6.-T*.7+s*20.);
}
vec3 veludo(float f, float s, float n){
  float a = .5+.5*cos(f);
  float q = .55+.45*sin(s*n*2.6+2.);
  float fio = pow(.5+.5*cos(f-.95), 16.);
  float fio2 = pow(.5+.5*cos(f+1.5), 9.);
  vec3 c = mix(vec3(.085,.0,.010), vec3(.50,.0,.030), pow(a,1.25));
  return c + vec3(.46,.012,.05)*fio*q + vec3(.22,.0,.02)*fio2*(1.-q*.5);
}
void main(){
  vec2 u = gl_FragCoord.xy / R; float asp = R.x/R.y;
  float m = min(u.x, 1.-u.x), lado = step(.5, u.x);
  // pano do fundo
  float f = fase(u.x, u.y, N*1.5);
  vec3 c = veludo(f, u.x, N*1.5) * .62;
  // refletor
  vec2 d = (u - L) * vec2(asp, 1.);
  float luz = exp(-dot(d,d)*3.2);
  c *= mix(1., .28 + 1.5*luz, I);
  c += vec3(.30,.09,.05) * luz * .16 * I;
  // folhas da frente
  float o = clamp(O*1.18 - (1.-u.y)*.18*(1.-O), 0., 1.);
  float w = mix(.5, B, o) + .035*O*(1.-O)*4.*sin(u.y*4.2+T*1.3+lado*1.7);
  float sombra = smoothstep(.0, .10, m-w);
  c *= mix(1., .25+.75*sombra, step(.002, O));
  if (m < w){
    float s = m/w*.5, n = N*mix(1., .5 + .9*B, O);
    float g = fase(s+lado*3.1, u.y, n);
    vec3 v = veludo(g, s+lado*3.1, n);
    v *= .80 + .35*exp(-dot(d,d)*1.6);
    v *= .35 + .65*smoothstep(.0,.06, w-m) ;
    c = v;
  }
  c *= .72 + .28*smoothstep(0.,.35,u.y);          // escurece perto do chão
  c *= 1. - .45*smoothstep(.72,1.,u.y);            // e perto do teto
  c += (h(gl_FragCoord.xy)-.5)*.018;
  if (V > .5 && m >= w) { float a = (1.-sombra)*.72; gl_FragColor = vec4(vec3(.06,0.,.01)*a, a); }
  else gl_FragColor = vec4(c, 1.);
}`;


const TETO = 520000;
export function motor(canvas, vazada, avisa) {
  const c = { aberta: 0, luz: 1, x: .5, y: .5, parada: false, corre: true, borda: .07, w: 2, h: 2 };
  const gl = canvas.getContext('webgl', { antialias: false, alpha: vazada, depth: false, stencil: false });
  if (!gl) { avisa('falhou'); return { muda() {}, mover() { avisa('fim'); } }; }
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const sh = (t, f) => { const x = gl.createShader(t); gl.shaderSource(x, f); gl.compileShader(x); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
  const rAF = self.requestAnimationFrame ? self.requestAnimationFrame.bind(self) : (f) => setTimeout(() => f(performance.now()), 16);

  let u = null, tempo = 8, ant = 0, pintado = 0, quadro = 0, anim = null, lx = .5, ly = .5, teto = TETO, lentos = 0;
  function medir() {
    const e = Math.min(1, Math.sqrt(teto / Math.max(1, c.w * c.h))), w = Math.max(2, Math.round(c.w * e)), h = Math.max(2, Math.round(c.h * e));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w; canvas.height = h;
  }
  function pintar() {
    if (!u) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const asp = canvas.width / canvas.height;
    gl.uniform2f(u.R, canvas.width, canvas.height); gl.uniform1f(u.T, tempo); gl.uniform1f(u.O, c.aberta);
    gl.uniform1f(u.N, Math.max(5, 7.4 * asp)); gl.uniform1f(u.I, c.luz); gl.uniform1f(u.B, c.borda); gl.uniform1f(u.V, vazada ? 1 : 0);
    gl.uniform2f(u.L, lx, ly); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function passo(t) {
    quadro = 0; const dt = Math.min(50, t - (ant || t)); ant = t;
    if (!c.parada) tempo += dt / 1000;
    if (anim) {
      anim.t0 ??= t;
      // computador lento: baixa a resolução em vez de engasgar
      if (dt > 24 && ++lentos === 6 && teto > 150000) { teto *= .45; lentos = 0; medir(); }
      const k = Math.min(1, (t - anim.t0) / anim.ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      c.aberta = anim.de + (anim.para - anim.de) * e;
      if (k === 1) { anim = null; avisa('fim'); }
    }
    if (anim || t - pintado > 30) {
      const s = 1 - Math.pow(.94, Math.min(50, t - pintado) / 16.7);
      lx += (c.x - lx) * s; ly += (c.y - ly) * s; pintado = t; pintar();
    }
    acordar();
  }
  function acordar() { if (quadro) return; if (u && c.corre && (anim || !c.parada)) quadro = rAF(passo); else ant = 0; }
  (function ver() {
    if (par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) return setTimeout(ver, 16);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return avisa('falhou');
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    u = Object.fromEntries(['R', 'T', 'O', 'N', 'I', 'B', 'V', 'L'].map((k) => [k, gl.getUniformLocation(pr, k)]));
    medir(); lx = c.x; ly = c.y; pintar(); avisa('pronta'); acordar();
  })();
  return {
    muda(o) { const tam = 'w' in o; if (anim) delete o.aberta; Object.assign(c, o); if (tam) medir(); if (tam || 'aberta' in o || 'borda' in o) pintar(); acordar(); },
    mover(para, ms) { anim = { de: c.aberta, para, ms, t0: null }; acordar(); }
  };
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  let m = null;
  self.onmessage = ({ data: d }) => {
    if (d.canvas) m = motor(d.canvas, d.vazada, (x) => self.postMessage(x));
    if (d.muda) m.muda(d.muda);
    if (d.mover) m.mover(...d.mover);
  };
}
