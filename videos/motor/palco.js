// Palco: tudo é função do tempo. Nenhum estado passa de um quadro para o outro.
const W = 1920, H = 1080, TAU = Math.PI * 2, INK = '#17151f', PAPEL = '#f3effb', BRANCO = '#ffffff', AMARELO = '#ffc21a', VERDE = '#5fd8a4', CORAL = '#ff7a59';
let x, L, COR, COR2, FD;   // contexto, linguagem, cores e fonte de cartaz
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ac = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const sai = k => 1 - (1 - cl(k)) ** 4, ent = k => cl(k) ** 3, vai = k => (k = cl(k), k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2);
const mola = (t, f = 2.2, z = .42) => { if (t <= 0) return 0; const w = TAU * f, d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
const pulso = (t, d = .5) => t < 0 || t > d ? 0 : Math.sin(Math.PI * t / d) * (1 - t / d) * 1.6;      // batida: sobe e some
const treme = (t, d = .5, a = 14) => t < 0 || t > d ? 0 : Math.sin(t * 58) * a * (1 - t / d) ** 2;
const claro = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 120; };
const tom = (c, k) => { const n = parseInt(c.slice(1), 16), a = k < 0 ? 0 : 255; k = Math.abs(k); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(mix(v, a, k)).toString(16).padStart(2, '0')).join(''); };
const EVENTOS = new Map(); let COLHE = false;
const ev = (n, t, v = 1) => { if (COLHE) EVENTOS.set(n + t.toFixed(3), { n, t: +t.toFixed(3), v }); };

const em = (cx, cy, o, f) => { x.save(); x.translate(cx, cy); if (o.rot) x.rotate(o.rot); if (o.inc) x.transform(1, 0, o.inc, 1, 0, 0); const e = o.esc ?? 1; x.scale(e * (o.ex ?? 1), e * (o.ey ?? 1)); if (o.alfa !== undefined) x.globalAlpha *= cl(o.alfa); if (e * (o.ex ?? 1) * (o.ey ?? 1)) f(); x.restore(); };
const forma = (a, b, w, h, r = 0) => { x.beginPath(); x.roundRect(a, b, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
const ret = (a, b, w, h, r, cor) => { forma(a, b, w, h, r); x.fillStyle = cor; x.fill(); };
const linhaRet = (a, b, w, h, r, cor, esp = 6) => { forma(a, b, w, h, r); x.strokeStyle = cor; x.lineWidth = esp; x.stroke(); };
const circ = (a, b, r, cor) => { x.beginPath(); x.arc(a, b, Math.max(0, r), 0, TAU); x.fillStyle = cor; x.fill(); };
const anel = (a, b, r, cor, esp = 6, i = 0, f = TAU) => { x.beginPath(); x.arc(a, b, Math.max(0, r), i, f); x.strokeStyle = cor; x.lineWidth = esp; x.lineCap = 'round'; x.stroke(); };
const risco = (pts, cor, esp = 8, k = 1) => {   // linha que se desenha de 0 a k
  if (k <= 0) return; let tot = 0; const s = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); tot += d; return d; }); let resta = tot * cl(k);
  x.beginPath(); x.moveTo(...pts[0]); for (let i = 0; i < s.length && resta > 0; i++) { const u = Math.min(1, resta / (s[i] || 1)); x.lineTo(mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u)); resta -= s[i]; }
  x.strokeStyle = cor; x.lineWidth = esp; x.lineCap = x.lineJoin = 'round'; x.stroke();
};
const curva = (a, b, alto = 0, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(a[0], b[0], u), mix(a[1], b[1], u) - alto * 4 * u * (1 - u)]; });
const noCaminho = (pts, k) => { const i = cl(k) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(i)); return [mix(pts[j][0], pts[j + 1][0], i - j), mix(pts[j][1], pts[j + 1][1], i - j)]; };
// Peça de cartaz: sombra dura e contorno grosso
const peca = (a, b, w, h, r, cor, s = 12, esp = 6) => { ret(a + s, b + s, w, h, r, INK); ret(a, b, w, h, r, cor); if (esp) linhaRet(a, b, w, h, r, INK, esp); };

const PESO = { Leitura: 700, Codigo: 600, Unbounded: 900, Grandstander: 900, Fredoka: 700, Bodoni: 900 }, larguras = new Map();
const fonte = (t, f) => `${PESO[f] || 400} ${t}px "${f}"`;
const larg = (s, t, f = 'Cartaz') => { const c = f + s; let v = larguras.get(c); if (v === undefined) { x.font = fonte(100, f); v = x.measureText(s).width / 100; larguras.set(c, v); } return v * t; };
const caber = (s, w, max, f) => Math.min(max, w / larg(s, 1, f));
const texto = (s, a, b, t, { f = 'Cartaz', cor = INK, al = 'left', contorno = 0, corC = INK } = {}) => { x.font = fonte(t, f); x.textAlign = al; x.textBaseline = 'alphabetic'; if (contorno) { x.strokeStyle = corC; x.lineWidth = contorno; x.lineJoin = 'round'; x.strokeText(s, a, b); } x.fillStyle = cor; x.fillText(s, a, b); };
// Letra por letra: fn(i, n) devolve {dx, dy, rot, esc, ex, ey, alfa, cor}
const letras = (s, a, b, t, o, fn) => { const cs = [...s], f = o.f || 'Cartaz', ini = o.al === 'center' ? a - larg(s, t, f) / 2 : a; let antes = ''; cs.forEach((c, i) => { const w = larg(c, t, f), px = ini + larg(antes + c, t, f) - w; antes += c; if (c === ' ') return; const g = fn(i, cs.length) || {}; if (g.alfa === 0 || g.esc === 0) return; em(px + w / 2 + (g.dx || 0), b - t * .36 + (g.dy || 0), g, () => texto(c, -w / 2, t * .36, t, { ...o, al: 'left', cor: g.cor || o.cor })); }); };
const sobeLetra = (t, passo = .03) => i => { const k = mola(t - i * passo, 2, .55); return { dy: (1 - k) * 90, rot: (1 - k) * .25, alfa: sai((t - i * passo) / .12) }; };
const quebrar = (s, t, f, w) => { const o = ['']; for (const p of s.split(' ')) { const n = o.at(-1) ? o.at(-1) + ' ' + p : p; larg(n, t, f) > w && o.at(-1) ? o.push(p) : o[o.length - 1] = n; } return o; };
// Nunca some de estalo: entra com mola e balança um pouco
const entra = (t, de = 'baixo', atraso = 0) => { const k = mola(t - atraso, 1.8, .5), r = 1 - k, a = sai((t - atraso) / .14); return { baixo: { dy: r * 220, rot: r * .06, alfa: a }, cima: { dy: -r * 260, rot: -r * .06, alfa: a }, esq: { dx: -r * 500, rot: -r * .1, alfa: a }, dir: { dx: r * 500, rot: r * .1, alfa: a }, cresce: { esc: Math.max(0, k), rot: r * .3, alfa: a } }[de]; };
const boia = (t, i = 0, a = 5) => ({ dx: Math.cos(t * .9 + i * 2.1) * a * .6, dy: Math.sin(t * 1.15 + i * 1.7) * a, rot: Math.sin(t * .8 + i) * a * .0018 });

// Fundos: sempre andando devagar
const FUNDOS = {
  linhas(t, c) { for (let j = 0; j < 14; j++) { let p = -(ac(j) * 900 + t * (18 + ac(j + 9) * 30)) % 900 - 60; for (let i = 0; p < W; i++) { const w = 50 + ac(j * 31 + i % 9) * 210; ret(p, 34 + j * 78, w, 22, 11, c); p += w + 24; } } },
  pontos(t, c) { for (let i = 0; i < 33; i++) for (let j = 0; j < 19; j++) circ(i * 60 + (j % 2) * 30, j * 60, 6 + 13 * (.5 + .5 * Math.sin(i * .33 + j * .24 - t * 1.1)), c); },
  sinais(t, c) { const s = L.sinais; for (let i = -1; i < 9; i++) for (let j = -1; j < 6; j++) { const d = (t * 26) % 240; em(i * 240 + d + (j % 2) * 120, j * 240 + d * .6 + 120, { rot: -.2 + .12 * Math.sin(t * .7 + i + j) }, () => texto(s[(i * 3 + j + 30) % s.length], 0, 40, 110, { f: 'Codigo', cor: c, al: 'center' })); } },
  aneis(t, c) { for (let i = 0; i < 11; i++) { const r = ((i * 130 + t * 40) % 1430); linhaRet(960 - r * .55, 540 - r, r * 1.1, r * 2, 40 + r * .1, c, 26); } },
  faixas(t, c) { x.save(); x.translate(960, 540); x.rotate(-.5); for (let i = -10; i < 11; i++) ret(-1500, i * 150 + (t * 24) % 150, 3000, 62, 31, c); x.restore(); },
  grade(t, c) { const d = (t * 14) % 90; for (let i = 0; i < 23; i++) ret(i * 90 - d, 0, 4, H, 0, c); for (let j = 0; j < 13; j++) ret(0, j * 90 - d * .7, W, 4, 0, c); },
};
const fundo = (cor, tipo, t) => { x.fillStyle = cor; x.fillRect(-200, -200, W + 400, H + 400); x.save(); FUNDOS[tipo](t, cor === INK ? '#211e2c' : tom(cor, claro(cor) ? -.055 : .07)); x.restore(); };
// O personagem: o cursor amarelo
const cursor = (a, b, w, h, rot = 0, cor = AMARELO, esp = 7) => em(a, b, { rot }, () => { ret(-w / 2 + 9, -h / 2 + 9, w, h, Math.min(w, h) * .2, INK); ret(-w / 2, -h / 2, w, h, Math.min(w, h) * .2, cor); if (esp) linhaRet(-w / 2, -h / 2, w, h, Math.min(w, h) * .2, INK, esp); });
const janela = (a, b, w, h, corpo, titulo = '', barra = INK) => { ret(a + 16, b + 16, w, h, 22, 'rgba(23,21,31,.9)'); ret(a, b, w, h, 22, corpo); x.save(); forma(a, b, w, h, 22); x.clip(); x.fillStyle = barra; x.fillRect(a, b, w, 58); x.restore();[CORAL, AMARELO, VERDE].forEach((c, i) => circ(a + 34 + i * 32, b + 29, 9, c)); titulo && texto(titulo, a + 140, b + 38, 24, { f: 'Codigo', cor: claro(barra) ? INK : '#b9b3cc' }); linhaRet(a, b, w, h, 22, INK, 6); };
const etiqueta = (s, a, b, t, cor, { f = 'Leitura', rot = 0, esc = 1, al = 'center', alfa, tinta = INK } = {}) => { const w = larg(s, t, f) + t * 1.1, h = t * 1.75; em(a, b, { rot, esc, alfa }, () => { const q = al === 'left' ? 0 : -w / 2; peca(q, -h / 2, w, h, t * .35, cor, 8, 5); texto(s, q + t * .55, t * .35, t, { f, cor: tinta }); }); return w; };
const confete = (t, cx, cy, n = 60, sem = 0) => { if (t < 0 || t > 2.6) return; for (let i = 0; i < n; i++) { const a = ac(i + sem) * TAU, v = 500 + ac(i * 3 + sem) * 1100, k = 1 - Math.exp(-t * 2.2), s = '{}();=<>#▍"+'[i % 12]; em(cx + Math.cos(a) * v * k / 1.6, cy + Math.sin(a) * v * k / 1.9 - 160 * k + 420 * t * t, { rot: a + t * (ac(i) * 10 - 5), alfa: (2.6 - t) / .6 }, () => texto(s, 0, 0, 38 + ac(i * 7) * 40, { f: 'Codigo', cor: [COR, COR2, AMARELO, VERDE, CORAL, BRANCO][i % 6], al: 'center', contorno: 7 })); } };
const raios = (cx, cy, t, cor, n = 14, r0 = 60, r1 = 220) => { if (t < 0 || t > .55) return; const k = sai(t / .55), g = 1 - ent(t / .55); for (let i = 0; i < n; i++) { const a = i / n * TAU + .1, d = mix(r0, r1, k); risco([[cx + Math.cos(a) * d, cy + Math.sin(a) * d], [cx + Math.cos(a) * (d + 60 * g), cy + Math.sin(a) * (d + 60 * g)]], cor, 12 * g + 1); } };
const seta = (pts, cor, esp, k) => { risco(pts, cor, esp, k); if (k > .05) { const p = noCaminho(pts, k), q = noCaminho(pts, k - .04), a = Math.atan2(p[1] - q[1], p[0] - q[0]); em(p[0], p[1], { rot: a }, () => { x.beginPath(); x.moveTo(esp * 1.9, 0); x.lineTo(-esp * 1.5, -esp * 2); x.lineTo(-esp * 1.5, esp * 2); x.closePath(); x.fillStyle = cor; x.fill(); }); } };
