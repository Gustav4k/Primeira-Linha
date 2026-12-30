// O filme: junta cenas, transições, cursor e câmera. __quadro(t) desenha qualquer instante.
const FAMILIAS = { Dela: 'Cartaz' };
function montar(lang, tempo, tela) {
  const r = ROTEIROS[lang]; COR = r.cor; COR2 = r.cor2; FD = FAMILIAS[r.fonte] || r.fonte;
  L = { sinais: { js: ['{}', '=>', ';', '()', 'let'], python: ['def', ':', '#', 'in', '[]'], html: ['<p>', '</>', '<a>', '<h1>'], css: ['#', '{}', '.a', 'px', ';'], ts: [': T', '<T>', '|', '=>'], sql: ['*', '=', 'AS', "''", ';'], java: ['new', '{}', ';', '[]'], c: ['*', '&', '%d', ';', '0'], cpp: ['<<', '::', '++', '&'], csharp: ['#', '=>', '{}', 'new'], php: ['$', '<?', '.', '=>'], go: [':=', '<-', '{}', 'go'] }[lang] };
  const tipos = Object.keys(FUNDOS), S = [...lang].reduce((a, c) => a + c.charCodeAt(0), 0); let linha = 0, antes = '';
  const cenas = r.cenas.map((d, i) => { const T = tempo.cenas[i]; if (d.cap) linha++; let f = i === 0 ? (['tijolos', 'soma', 'raias', 'partitura', 'pula', 'pacotes'].includes(d.jeito) ? COR : ['pinta', 'bits'].includes(d.jeito) ? INK : ['etiquetas', 'cobra'].includes(d.jeito) ? COR : COR2) : d.tipo === 'codigo' ? [COR, PAPEL, COR2][(i + S) % 3] : ['particulas', 'memoria', 'multidao'].includes(d.tipo) ? (d.tipo === 'multidao' ? '#9fd8ff' : INK) : d.tipo === 'jogo' ? '#9fd8ff' : d.tipo === 'final' ? COR : d.tipo === 'pagina' && d.modo === 'morta' ? '#b9b3c4' : [INK, COR2, PAPEL, COR][(i + S) % 4]; if (f === INK && ['telas', 'camadas', 'volta', 'tabela', 'canal', 'fabrica', 'flex'].includes(d.tipo)) f = COR2; if (d.tipo === 'camadas') f = antes === PAPEL ? COR : PAPEL; if (f === antes) f = f === PAPEL ? COR2 : f === INK ? COR2 : f === COR ? PAPEL : COR; antes = f;
    return { d, i, T0: T.t0, D: T.t1 - T.t0, q: T.falas.flat().map(v => v - T.t0), f: T.falas.map(v => v[0] - T.t0), fundo: f, tinta: claro(f) ? INK : BRANCO, linha, bg: tipos[(i * 5 + S) % tipos.length], trans: i === 0 ? 0 : 1 + (i * 5 + S) % 6 }; });
  const A = new OffscreenCanvas(W, H), xa = A.getContext('2d'), xt = tela.getContext('2d');
  const cena = (k, t) => { const c = { ...cenas[k], t: t - cenas[k].T0 }; fundo(c.fundo, c.bg, t); const z = 1 + .025 * cl(c.t / c.D); x.save(); x.translate(960, 540); x.scale(z, z); x.translate(-960, -540); const p = CENAS[c.d.tipo](c); x.restore(); return p; };
  const pose = (k, t) => { const g = x; x = nulo; const c = { ...cenas[k], t: t - cenas[k].T0 }, p = CENAS[c.d.tipo](c); x = g; return p; };
  const NUL = new OffscreenCanvas(8, 8), nulo = NUL.getContext('2d');
  const cobre = (tr, k, c1, c2, P) => {   // k de -1 (nada) a 0 (tudo coberto) a 1 (nada)
    const e = k < 0 ? vai(k + 1) : 1 - vai(k), indo = k < 0;
    if (tr === 1) for (let j = 0; j < 6; j++) { const q = cl((k < 0 ? k + 1 : k) * 1.7 - j * .14), w = (W + 400) * vai(q); ret(indo ? -200 : -200 + w, j * 180 - 2, indo ? w : W + 400 - w, 184, 60 * (1 - (indo ? vai(q) : 1 - vai(q))) + 0, [c1, c2, AMARELO][j % 3]); }
    else if (tr === 2) { const s = e * 2600; em(P[0], P[1], { rot: (1 - e) * 1.2 }, () => { ret(-s * .7, -s, s * 1.4, s * 2, s * .05, INK); ret(-s * .7 + 40, -s + 40, s * 1.4 - 80, s * 2 - 80, s * .05, AMARELO); }); }
    else if (tr === 3) { [INK, c2, c1].forEach((c, j) => circ(mix(P[0], 960, e), mix(P[1], 540, e), Math.max(0, e * 1.25 - j * .1) * 1250, c)); }
    else if (tr === 4) { for (let a = 0; a < 12; a++) for (let b = 0; b < 7; b++) { const q = cl((k < 0 ? k + 1 : k) * 2 - (a + b) / 18), s = indo ? vai(q) : 1 - vai(q); s > 0 && em(a * 160 + 80, b * 160 + 60, { rot: (1 - s) * 1.6, esc: s * 1.03 }, () => ret(-80, -80, 160, 160, 0, (a + b) % 2 ? c1 : c2)); } }
    else if (tr === 5) { x.save(); x.translate(960, 540); x.rotate(-.42); [c2, AMARELO, c1].forEach((c, j) => { const q = cl((k < 0 ? k + 1 : k) * 1.35 - (indo ? j * .16 : (2 - j) * .16)), w = 2700 * vai(q); ret(indo ? -1350 : -1350 + w, -1100, indo ? w : 2700 - w, 2200, 0, c); }); x.restore(); }
  };
  const corDoCursor = c => c.fundo === AMARELO && !['codigo', 'flex', 'tabela'].includes(c.d.tipo) ? BRANCO : AMARELO;
  const desenha = t => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; t = Math.min(t, tempo.dur - .001); let k = cenas.findLastIndex(c => t >= c.T0); const prox = cenas[k + 1], M = .42, dN = prox ? prox.T0 - t : 9, dA = t - cenas[k].T0; let P;
    if (k && dA < M || dN < M) { const entrando = !(dN < M), alvo = entrando ? cenas[k] : prox, tr = alvo.trans, q = entrando ? dA / M : -dN / M, ant = alvo.i - 1; const p1 = pose(ant, alvo.T0 - .001), p2 = pose(alvo.i, alvo.T0 + M), m = vai((q + 1) / 2), pp = p1.slice(0, 5).map((v, i) => mix(v, p2[i], m)); pp[1] -= 160 * Math.sin(Math.PI * m); pp[4] += Math.sin(Math.PI * m) * .9 * Math.sign(p2[0] - p1[0] || 1);
      if (tr === 6) { const s = m * (W + 60); em(-s, 0, { rot: 0 }, () => cena(ant, Math.min(t, alvo.T0 - .001))); em(W + 60 - s, 0, {}, () => { x.beginPath(); x.rect(0, 0, W, H); x.clip(); cena(alvo.i, Math.max(t, alvo.T0)); }); ret(W - s, -10, 60, H + 20, 0, INK); }
      else { cena(entrando ? alvo.i : ant, t); cobre(tr, q, alvo.fundo === INK ? COR : alvo.fundo, alvo.fundo === COR2 ? COR : COR2, pp); } P = pp; ev('passa', alvo.T0 - .3, tr); cursor(...P, corDoCursor(q < 0 ? cenas[ant] : alvo)); }
    else { P = cena(k, t); if (P) { const e = P[5]; cursor(...P.slice(0, 5), e ? AMARELO : corDoCursor(cenas[k]), e ? 0 : 7); } }
    if (t < .5) { x.fillStyle = `rgba(23,21,31,${1 - sai(t / .5)})`; x.fillRect(0, 0, W, H); } if (t > tempo.dur - .5) { x.fillStyle = `rgba(23,21,31,${1 - (tempo.dur - t) / .5})`; x.fillRect(0, 0, W, H); }
  };
  // Quantas fotos por quadro: mais nas transições e logo depois de cada deixa, onde há velocidade
  const pressa = t => { let n = 1; for (const c of cenas) { if (Math.abs(t - c.T0) < .42) return 8; if (t > c.T0 && t < c.T0 + c.D) for (const q of c.q) if (t - c.T0 - q > -.45 && t - c.T0 - q < .7) n = 4; } return n; };
  const quadro = (t, nitido) => { const n = nitido ? 1 : pressa(t); if (n === 1) { x = xt; desenha(t); return; } for (let i = 0; i < n; i++) { x = xa; desenha(t + i * .75 / 60 / n); xt.setTransform(1, 0, 0, 1, 0, 0); xt.globalAlpha = 1 / (i + 1); xt.drawImage(A, 0, 0); } xt.globalAlpha = 1; };
  const eventos = () => { COLHE = true; EVENTOS.clear(); x = xa; for (let t = 0; t < tempo.dur; t += .2) desenha(t); COLHE = false; return [...EVENTOS.values()].filter(e => e.t >= 0 && e.t < tempo.dur).sort((a, b) => a.t - b.t); };
  return { cenas, quadro, eventos, dur: tempo.dur };
}
