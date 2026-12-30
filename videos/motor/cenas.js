// Cenas de uso geral. c = {t, D, q: deixas, f: início de cada fala, d: dados, fundo, tinta, i, T0}. Cada uma devolve a pose do cursor [x, y, w, h, rot].
const CENAS = {};
const desde = (c, i) => c.t - (c.q[i] ?? 1e9), som = (c, n, i, v, mais = 0) => ev(n, c.T0 + c.q[i] + mais, v);
const passoDe = c => { const n = c.d.passos?.length || 0, q = c.d.falas.length >= n ? c.f : c.q; let i = -1; q.forEach((v, k) => { if (c.t >= v) i = k; }); return { q, i }; };
const cabeca = (c, largura = 1300) => {   // o título da cena é uma linha de código: número à esquerda, texto na fonte da linguagem
  if (!c.d.cap) return; const t = c.t - .25, s = c.d.cap, tam = caber(s, largura, 76, FD);
  em(110, 104, { esc: mola(t, 2, .5) }, () => { ret(-42 + 6, -34 + 6, 84, 68, 14, c.tinta === INK ? INK : COR2); ret(-42, -34, 84, 68, 14, c.tinta === INK ? BRANCO : COR); texto(String(c.linha), 0, 16, 44, { f: 'Codigo', al: 'center' }); });
  letras(s, 180, 104 + tam * .36, tam, { f: FD, cor: c.tinta }, sobeLetra(t - .1, .018)); ev('titulo', c.T0 + .3);
};
const semMarca = s => s.replace(/\*/g, '');

CENAS.dividido = c => {
  const { t, d } = c, B = c.f.at(-1) === c.f[0] ? c.q.at(-1) : c.f.at(-1), k = vai((t + .1) / .8), k2 = vai((t - B + .3) / .7), meio = mix(960, 960 - 0, k);
  x.save(); x.beginPath(); x.moveTo(-50, -50); x.lineTo(meio + 90, -50); x.lineTo(meio - 90, H + 50); x.lineTo(-50, H + 50); x.clip(); fundo(c.fundo === COR ? PAPEL : COR, 'linhas', t); x.restore();
  x.save(); x.beginPath(); x.moveTo(meio + 90, -50); x.lineTo(W + 50, -50); x.lineTo(W + 50, H + 50); x.lineTo(meio - 90, H + 50); x.clip(); fundo(INK, 'sinais', t); x.restore();
  const lado = (l, cx, t0, tinta, cx2) => { const u = t - t0, tam = caber(l[0], 700, d.cap ? 130 : 150, FD); letras(l[0], cx, d.cap ? 390 : 330, tam, { f: FD, cor: tinta, al: 'center' }, sobeLetra(u, .04)); l[1].forEach((s, i) => { const v = u - .5 - i * .38, tt = caber(s, 640, 52, 'Leitura'), g = entra(v, tinta === INK ? 'esq' : 'dir'), b = boia(t, i, 4); em(cx + g.dx + b.dx, (d.cap ? 540 : 500) + i * 128 + b.dy, { rot: (i % 2 ? .02 : -.02) + g.rot, alfa: g.alfa }, () => { peca(-larg(s, tt, 'Leitura') / 2 - 34, -50, larg(s, tt, 'Leitura') + 68, 96, 18, tinta === INK ? BRANCO : COR2, 10); texto(s, 0, tt * .34, tt, { f: 'Leitura', al: 'center' }); }); ev('peca', c.T0 + t0 + .5 + i * .38); }); };
  lado(d.a, 470, .4, INK); lado(d.b, 1450, B - .1, BRANCO); cabeca({ ...c, tinta: INK }, 640); em(1450, 600, { esc: mola(t - .8, 1.6, .5) * (1 - sai((t - B + .1) / .3)), rot: Math.sin(t * 2) * .12 }, () => texto('?', 0, 150, 420, { f: FD, cor: COR2, al: 'center' })); ev('vento', c.T0 + B - .2);
  return [mix(960, 960, k), 540 + Math.sin(t * 1.3) * 20, 44, mix(200, 900, k) + 30 * pulso(t - B), .165];
};

CENAS.ano = c => {   // uma estrada de anos: a câmera corre até cada fato
  const { t, d } = c, n = d.fatos.length, passo = 1250, alvo = i => i < 0 ? -500 : i * passo; let cam = -500; c.f.forEach((q, i) => cam += (alvo(i) - alvo(i - 1)) * vai((t - q + .45) / .95));
  const vel = c.f.some(q => Math.abs(t - q) < .4) ? 1 : 0, chao = 760; cabeca(c);
  const an = i => { const a = Math.floor(i), f = d.fatos; return a < 0 ? mix(d.de, f[0][0], cl((cam + 500) / 500)) : a >= n - 1 ? f[n - 1][0] : mix(f[a][0], f[a + 1][0], i - a); }, ano = an(cam / passo);
  x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
  ret(0, chao + 6, W, H, 0, c.tinta === INK ? tom(c.fundo, -.13) : '#0f0d15'); ret(0, chao, W, 12, 0, c.tinta);
  for (let i = -20; i < n * 12 + 20; i++) { const px = 960 + i * passo / 12 - cam; if (px > -40 && px < W + 40) ret(px, chao + 12, i % 12 ? 6 : 14, i % 12 ? 26 : 60, 3, c.tinta); }
  d.fatos.forEach(([a, s], i) => { const px = 960 + i * passo - cam, u = t - c.f[i] + .05; if (px < -900 || px > W + 900) return; const k = mola(u, 1.7, .45), ls = quebrar(s, 62, 'Leitura', 800), g = 1 - Math.abs(px - 960) / 1800;
    em(px, chao, { ey: Math.max(.001, k), ex: Math.max(.001, .6 + .4 * k), rot: Math.sin(t * 1.2 + i) * .008, alfa: g }, () => { ret(-7, -190, 14, 190, 0, c.tinta); const h = 90 + ls.length * 78; peca(-450, -190 - h, 900, h, 26, [BRANCO, COR2, AMARELO, BRANCO][i % 4] === c.fundo ? BRANCO : [BRANCO, COR2, AMARELO, BRANCO][i % 4], 14); ls.forEach((l, j) => texto(l, 0, -190 - h + 96 + j * 78, 62, { f: 'Leitura', al: 'center' })); }); ev('baque', c.T0 + c.f[i] + .12); ev('vento', c.T0 + c.f[i] - .35); });
  const s = String(Math.round(ano)); [...s].forEach((l, i) => { const f = i === 3 ? (ano % 1 + 1) % 1 : 0, giro = i === 3 && vel; em(960 + (i - 1.5) * 205, chao + 215, { esc: 1 + .05 * pulso(t - (c.f.findLast(q => q <= t) ?? -9), .4) }, () => { x.save(); x.beginPath(); x.rect(-110, -150, 220, 210); x.clip(); texto(giro ? String(Math.floor(ano) % 10) : l, 0, giro ? 45 - f * 200 : 45, 230, { f: FD === 'Boldonse' ? 'Cartaz' : FD, cor: c.tinta, al: 'center' }); giro && texto(String((Math.floor(ano) + 1) % 10), 0, 245 - f * 200, 230, { f: FD === 'Boldonse' ? 'Cartaz' : FD, cor: c.tinta, al: 'center' }); x.restore(); }); });
  x.restore(); const correndo = c.f.reduce((a, q) => a + pulso(t - q + .45, .95), 0);
  return [960 + 8 * Math.sin(t * 3), chao - 60 - 90 * correndo, 40, 112 + 10 * Math.sin(t * 5), .34 * correndo];
};

CENAS.caixas = c => {   // caixas com etiqueta: o valor cai dentro
  const { t, d } = c; cabeca(c); let pose = [200, 860, 34, 90, 0];
  d.itens.forEach(([nome, val, tipo], i) => { const u = desde(c, i), cx = 380 + i * 580, k = mola(u, 1.8, .5), b = boia(t, i, 6), abre = sai((u - .5) / .3) * (1 - sai((u - 1.5) / .3)), cor = [COR2, AMARELO, BRANCO][i] === c.fundo ? BRANCO : [COR2, AMARELO, BRANCO][i]; if (u < 0) { em(cx, 640, { alfa: .25 }, () => linhaRet(-190, -140, 380, 300, 20, c.tinta, 6)); return; }
    const cai = ent((u - .75) / .42), tv = caber(val, 300, 110, 'Codigo'), dentro = u > 1.17, am = pulso(u - 1.17, .5);
    em(cx + b.dx, 640 + b.dy + (1 - k) * 400, { ex: 1 + am * .08, ey: 1 - am * .1, rot: b.rot }, () => {
      peca(-190, -140, 380, 300, 20, cor, 16); em(0, 0, {}, () => { x.save(); forma(-187, -137, 374, 294, 18); x.clip(); ret(-190, -140, 380, 34, 0, tom(cor, -.2)); x.restore(); });
      const vy = mix(-560, 40, cai); if (u > .5) texto(val, 0, vy + tv * .3, tv, { f: 'Codigo', al: 'center' });
      em(-190, -140, { rot: -abre * 1.9 }, () => ret(0, -14, 190, 18, 6, INK)); em(190, -140, { rot: abre * 1.9 }, () => ret(-190, -14, 190, 18, 6, INK));
      const w = larg(nome, 46, 'Codigo') + 60; em(0, 200, { rot: -.05, esc: mola(u - .25, 2.2, .45) }, () => { ret(-3, -44, 6, 34, 0, INK); peca(-w / 2, -26, w, 76, 12, BRANCO, 8, 5); texto(nome, 0, 28, 46, { f: 'Codigo', al: 'center' }); });
      if (tipo) em(150, -160, { rot: .1, esc: mola(u - 1.5, 2.4, .4) }, () => etiqueta(tipo, 0, 0, 38, tipo === 'const' ? CORAL : VERDE, { f: 'Codigo' }));
      if (tipo === 'const' && u > 2) em(-190, -120, { esc: 1.1 * mola(u - 2, 2.5, .4) }, () => { anel(0, -22, 24, INK, 13, Math.PI, TAU); RR(-38, -22, 76, 58, 10, AMARELO); circ(0, 6, 9, INK); });
      raios(0, 0, u - 1.17, INK, 12, 220, 300); }); som(c, 'entra', i); som(c, 'baque', i, 1, 1.17); tipo && som(c, 'pop', i, 1, 1.5); if (tipo === 'const') som(c, 'clique', i, 1, 2.05);
    pose = [cx - 240, 560 - 60 * pulso(u, .6), 34, 96, -.12 + .4 * pulso(u, .5)]; });
  if (c.d.itens[1][0] === c.d.itens[0][0] && desde(c, 1) > 0) { const u = desde(c, 1); seta(curva([500, 440], [840, 440], 130), c.tinta, 12, sai((u - .2) / .6)); }
  return pose;
};

// ---- código
const LETRA = { comentario: '#8f89a3', texto: '#5fd8a4', numero: '#ff9d6e', palavra: '#ffc21a', nome: '#a9b8ff', '': '#f3effb' };
const tintas = new Map();
const tintaDe = (s, l) => { const k = l + s; if (!tintas.has(k)) { const o = Array(s.length).fill(LETRA['']); for (const m of s.matchAll(REGRAS[l])) { const q = m.slice(1).findIndex(g => g !== undefined); if (l === 'html' && q === 1) { let i = m.index; m[0].split(/("[^"]*"?)/).forEach((p, j) => { o.fill(LETRA[j % 2 ? 'texto' : 'palavra'], i, i += p.length); }); } else o.fill(LETRA[NOMES_COR[q]], m.index, m.index + m[0].length); } tintas.set(k, o); } return tintas.get(k); };
const sinalErro = (a, b, w, k) => { x.beginPath(); for (let i = 0; i <= 60 * k; i++) x.lineTo(a + i / 60 * w, b + Math.sin(i * 1.1) * 7); x.strokeStyle = CORAL; x.lineWidth = 7; x.lineCap = 'round'; x.stroke(); };
CENAS.codigo = c => {
  const { t, d } = c, { q, i: agora } = passoDe(c), ps = d.passos, cod = d.codigo.replace(/\t/g, '    '), novo = (ps.find(p => p.troca)?.troca || '').replace(/\t/g, '    '), li = cod.split('\n'), ln = novo ? novo.split('\n') : li, n = li.length, mc = Math.max(...li.map(s => s.length), ...ln.map(s => s.length));
  const iSai = ps.findIndex(p => p.saida), iPag = ps.findIndex(p => p.pagina), nSai = iSai < 0 ? 0 : Math.max(...ps.filter(p => p.saida).map(p => p.saida.split('\n').length)), hS = nSai ? 74 + nSai * 58 : 0, abreS = iSai < 0 ? 0 : vai((t - q[iSai] + .15) / .55), abreP = iPag < 0 ? 0 : vai((t - q[iPag] + .1) / .7);
  const topo = d.cap ? 200 : 110, livre = 940 - topo, area = livre - (hS ? hS + 34 : 0), tam = Math.min(74, (area - 110) / (n * 1.5), (iPag < 0 ? 1580 : 1000) / (mc * .6 + 2.4)), lh = tam * 1.5, w = mc * tam * .6 + tam * 3.6, h = n * lh + 110, desce = (hS + 34) / 2 * abreS, X = mix(960 - w / 2, 90, abreP), Y = topo + (livre - h) / 2 - desce, cw = tam * .6;
  cabeca(c); const ch = entra(t - .15, 'baixo'), troca = novo ? t - q[ps.findIndex(p => p.troca)] : -1, p = ps[agora] || {}, u = t - (q[agora] ?? 0), er = p.erro ? u : -1, foco = agora >= 0 && p.foco && !p.pagina ? p.foco : null, kf = foco ? vai(u / .5) * (1 - vai((t - (q[agora + 1] ?? c.D) + .1) / .5)) : 0;
  let pose = [X + 90, Y + 100, cw * .5, tam * 1.15, 0]; ev('entra', c.T0 + .2);
  const fy = foco ? Y + 58 + 26 + ((foco[0] + foco[1]) / 2 - .5) * lh : 540; x.save(); x.translate(960, fy); x.scale(1 + .1 * kf, 1 + .1 * kf); x.translate(-960, -fy + (540 - fy) * .16 * kf);
  em(X + w / 2 + treme(er, .55, 20), Y + h / 2 + ch.dy, { rot: (1 - cl(t / .7)) * .04 + Math.sin(t * .6) * .004, alfa: ch.alfa }, () => {
    janela(-w / 2, -h / 2, w, h, INK, 'primeira-linha.' + ({ python: 'py', csharp: 'cs' }[d.lang] || d.lang)); const x0 = -w / 2 + tam * 2.4, y0 = -h / 2 + 58 + 26;
    let ate = 0, fimAntes = 0; const cor1 = tintaDe(cod, d.lang), cor2 = novo ? tintaDe(novo, d.lang) : null; let pos = 0, pos2 = 0; const feito = [];
    ps.forEach((s, k) => { if (!s.digita) return; const a = li.slice(0, fimAntes).join('\n').length, b = li.slice(0, s.digita).join('\n').length, dur = Math.min((q[k + 1] ?? c.D) - q[k] - .5, (b - a) / 17); feito.push([a, b, q[k] + (k ? 0 : .1), Math.max(.4, dur)]); fimAntes = s.digita; });
    const quando = j => { const f = feito.find(f => j < f[1]) || feito.at(-1); return f ? f[2] + (j - f[0]) / Math.max(1, f[1] - f[0]) * f[3] : 0; };
    let ult = null;
    li.forEach((s, l) => { const y = y0 + (l + .72) * lh, vis = quando(pos) <= t; texto(String(l + 1), x0 - tam * .75, y, tam * .7, { f: 'Codigo', cor: p.erro === l + 1 && u > .15 ? CORAL : '#5d5870', al: 'right' });
      const nl = ln[l] ?? '', mudou = novo && nl !== s, ap = foco ? (l + 1 >= foco[0] && l + 1 <= foco[1] ? 1 : 1 - .72 * kf) : 1;
      if (foco && l + 1 >= foco[0] && l + 1 <= foco[1]) ret(x0 - tam * .3, y - lh * .72, (s.length * cw + tam * .6) * sai(u / .5), lh, 10, 'rgba(255,194,26,.17)');
      x.save(); x.globalAlpha *= ap;
      if (!mudou || troca < 0) for (let j = 0; j < s.length; j++) { const z = quando(pos + j); if (t < z) break; ult = [x0 + (j + 1) * cw, y]; if (s[j] === ' ') continue; const k = mola(t - z, 3.4, .5); k > .97 && t - z > .5 ? texto(s[j], x0 + j * cw, y, tam, { f: 'Codigo', cor: cor1[pos + j] }) : em(x0 + (j + .5) * cw, y - tam * .33, { esc: .3 + .7 * k, dy: 0 }, () => texto(s[j], -cw / 2, tam * .33, tam, { f: 'Codigo', cor: cor1[pos + j] })); (pos + j) % 2 || ev('tecla', c.T0 + z, .5 + ac(pos + j) * .5); }
      else { let a = 0; while (a < Math.min(s.length, nl.length) && s[a] === nl[a]) a++; let b = 0; while (b < Math.min(s.length, nl.length) - a && s.at(-1 - b) === nl.at(-1 - b)) b++; const k = vai(troca / .6);
        for (let j = 0; j < nl.length; j++) { const cor = cor2[pos2 + j]; if (j < a) texto(nl[j], x0 + j * cw, y, tam, { f: 'Codigo', cor }); else if (j >= nl.length - b) texto(nl[j], x0 + mix(j - nl.length + s.length, j, k) * cw, y, tam, { f: 'Codigo', cor }); else { const z = mola(troca - .3 - (j - a) * .035, 2.6, .4); em(x0 + (j + .5) * cw, y - tam * .33 - (1 - z) * 60, { esc: Math.max(0, z) }, () => { ret(-cw * .55, -tam * .62, cw * 1.1, tam * 1.2, 6, 'rgba(95,216,164,.32)'); texto(nl[j], -cw / 2, tam * .33, tam, { f: 'Codigo', cor }); }); } }
        for (let j = a; j < s.length - b; j++) { const k = ent(troca / .6); k < 1 && em(x0 + (j + .5) * cw, y - tam * .33 + k * 300, { rot: k * (ac(j) * 4 - 2), alfa: 1 - k }, () => texto(s[j], -cw / 2, tam * .33, tam, { f: 'Codigo', cor: CORAL })); }
        ult = [x0 + nl.length * cw, y]; }
      x.restore(); if (p.erro === l + 1) sinalErro(x0 + (s.length - s.trimStart().length) * cw, y + tam * .32, s.trim().length * cw, sai(u / .5));
      pos += s.length + 1; pos2 += nl.length + 1; });
    if (ult) pose = [X + w / 2 + ult[0] + cw * .45, Y + h / 2 + ult[1] - tam * .33, cw * .5, tam * 1.15, 0];
    if (p.erro) em(w / 2 - 24, -h / 2 + 20, { esc: mola(u, 2.3, .4), rot: .16 }, () => { CC(0, 0, 50, CORAL, 9); texto('!', 0, 26, 74, { cor: BRANCO, al: 'center' }); });
    if (p.nota) { const l = p.foco[0], xx = x0 + ((li[l - 1] || '').length + 1.2) * cw, tn = 40, wn = larg(p.nota, tn, 'Leitura') + tn * 1.1, lado = X + w / 2 + xx + wn < 1880; em(lado ? xx : w / 2 - wn - 20, y0 + (l - (lado ? .5 : 0)) * lh + (lado ? 0 : 44), { esc: mola(u - .35, 2.2, .45), rot: -.03 }, () => etiqueta(p.nota, 0, 0, tn, AMARELO, { al: 'left' })); ev('pop', c.T0 + q[agora] + .35); }
  });
  x.restore();
  if (iSai >= 0 && abreS > 0) { const sT = ps.slice(0, agora + 1).findLast(s => s.saida), sq = q[ps.indexOf(sT)] ?? q[iSai], v = t - sq, ruim = !!(sT?.erro), wS = Math.max(760, Math.min(1500, larg(sT?.saida.split('\n').reduce((a, b) => a.length > b.length ? a : b) || '', 44, 'Codigo') + 220)), yS = Y + h + 34;
    em(960, yS + hS / 2 + (1 - mola(t - q[iSai] + .15, 1.7, .5)) * 500, { rot: -.006, ey: 1 - .08 * pulso(v, .3) }, () => { peca(-wS / 2, -hS / 2, wS, hS, 20, ruim ? CORAL : BRANCO, 14); ret(-wS / 2 + 24, -hS / 2 + 22, 12, hS - 44, 6, ruim ? INK : VERDE); let ac0 = 0; (sT?.saida || '').split('\n').forEach((s, j) => { const m = Math.floor((v - .25) * 38) - ac0; ac0 += s.length + 3; m > 0 && texto(s.slice(0, m), -wS / 2 + 66, -hS / 2 + 72 + j * 58, 44, { f: 'Codigo' }); }); if (!ruim) em(wS / 2 - 60, 0, { esc: mola(v - .5, 2.2, .4) }, () => { circ(0, 0, 32, VERDE); risco([[-14, 1], [-3, 13], [16, -12]], INK, 9, sai((v - .6) / .3)); }); });
    ps.forEach((s, k) => s.saida && ev(s.erro ? 'erro' : 'certo', c.T0 + q[k] + .3)); }
  if (abreP > 0) PAGINAS(c, novo || cod, t - q[iPag], mix(W + 100, X + w + 60, abreP), 210, W - 90 - (90 + w + 60), 700);
  ps.forEach((s, k) => { s.erro && !s.saida && ev('erro', c.T0 + q[k]); s.troca && ev('troca', c.T0 + q[k]); s.pagina && ev('vento', c.T0 + q[k] - .1); s.pagina && ev('certo', c.T0 + q[k] + .6); });
  const pisca = u > 1.2 && Math.sin(t * 6) < -.2 ? .25 : 1; pose[3] *= pisca; if (agora < 0) pose = [X + 110, Y + 100 + ch.dy, 20, 60, 0]; if (kf) { const z = 1 + .1 * kf; pose = [960 + z * (pose[0] - 960), fy + z * (pose[1] - fy + (540 - fy) * .16 * kf), pose[2] * z, pose[3] * z, 0]; } return pose;
};
// O navegador ao lado do código
const PAGINAS = (c, cod, t, a, b, w, h) => {
  janela(a, b, w, h, BRANCO, '', COR2); ret(a + 140, b + 14, w - 180, 32, 16, BRANCO); let y = b + 58; const l = c.d.lang, m = 44;
  if (l === 'css') { if (/button/.test(cod)) { const sobre = (t % 2.6) > 1.1, k = sobre ? sai((t % 2.6 - 1.1) / .3) : 1 - sai((t % 2.6) / .3), cx = a + w / 2, cy = b + h / 2; em(cx, cy, { esc: 1 + .16 * k }, () => { peca(-130, -52, 260, 104, 22, k > .5 ? '#ff6347' : '#ffd700', 10); texto('Jogar', 0, 17, 50, { f: 'Leitura', al: 'center', cor: INK }); }); em(mix(cx + 190, cx + 60, k), mix(cy + 240, cy + 50, k), {}, () => mao()); }
    else { const k = mola(t - .3, 1.6, .5), ls = ['Festa', 'na', 'praça']; ls.forEach((s, i) => { x.font = `${Math.round(700)} 10px Leitura`; texto(s, a + m, y + 100 + i * mix(56, 104, k), mix(44, 104, k), { f: 'Leitura', cor: k > .5 ? '#ff6347' : INK }); });[0, 1, 2].forEach(i => ret(a + m, y + 440 + i * 40, (w - 2 * m) * [1, .9, .55][i], 16, 8, '#d9d3e6')); } return; }
  const itens = l === 'php' ? ['Caneca', 'Boné', 'Adesivo'].map(s => ['li', s]) : [...cod.matchAll(/<(h1|h2|p|li)>([^<]*)/g)].map(z => [z[1], z[2]]);
  itens.forEach(([tag, s], i) => { const u = t - .5 - i * .35, g = entra(u, 'baixo'), tm = { h1: 64, h2: 52, p: 36, li: 46 }[tag], ls = quebrar(s, tm, 'Leitura', w - 2 * m - (tag === 'li' ? 50 : 0)); ls.forEach(z => { y += tm * 1.45; em(a + m, y + g.dy, { alfa: g.alfa }, () => { if (tag === 'li') circ(12, -tm * .32, 9, COR); texto(z, tag === 'li' ? 46 : 0, 0, tm, { f: 'Leitura' }); }); }); y += 14; ev('pop', c.T0 + c.t - t + .5 + i * .35, .6); });
};
const mao = (cor = BRANCO) => { x.beginPath();[[0, 0], [0, 62], [15, 48], [26, 74], [38, 68], [27, 43], [47, 43]].forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = cor; x.fill(); x.strokeStyle = INK; x.lineWidth = 7; x.lineJoin = 'round'; x.stroke(); };

CENAS.frase = c => {   // cartaz de letras: cada linha empurra a anterior e muda de fonte
  const { t, d } = c, F = d.fonte, l = d.linhas.map((s, i) => ({ s, i })).filter(z => z.s), alturas = l.map(z => { const s = semMarca(z.s); return caber(s, 1500, l.length > 3 ? 175 : 230, F); }); const folga = Math.min(1, 800 / (alturas.reduce((a, b) => a + b, 0) * 1.12)); alturas.forEach((v, i) => alturas[i] = v * folga);
  const vistos = l.map(z => mola(desde(c, z.i) + .05, 1.7, .55)), tot = alturas.reduce((a, v, i) => a + v * 1.12 * vistos[i], 0); let y = 525 - tot / 2, ult = [960, 540, 40, 110, 0]; const zoom = 1 + .035 * t / c.D;
  em(960, 540, { esc: zoom, rot: -.02 + .012 * Math.sin(t * .5) }, () => { x.translate(-960, -540); l.forEach((z, j) => { const u = desde(c, z.i); if (u < -.05) return; const T = alturas[j], partes = z.s.split('*'), s = semMarca(z.s), w = larg(s, T, F), x0 = 960 - w / 2; y += T * 1.12 * vistos[j]; let antes = '';
      [0, 1].forEach(vezD => { antes = ''; partes.forEach((p, k) => { if (!p) return; const a = x0 + larg(antes, T, F), w2 = larg(antes + p, T, F) - larg(antes, T, F); antes += p; const forte = k % 2; if (!vezD) { if (forte) em(a + w2 / 2, y - T * .34, { ex: sai((u - .12) / .35), rot: -.012 }, () => { ret(-w2 / 2 - 14, -T * .5, w2 + 40, T * 1.02, 16, INK); ret(-w2 / 2 - 24, -T * .54, w2 + 40, T * 1.02, 16, c.fundo === COR2 || c.fundo === INK ? COR : COR2); }); return; } letras(p, a, y, T, { f: F, cor: forte ? INK : c.tinta }, i => { const e = mola(u - i * .028, 2.1, .5); return { esc: Math.max(0, e), rot: (1 - e) * (i % 2 ? .6 : -.6), dy: (1 - e) * -120 + treme(u - .1, .3, 5) }; }); }); });
      som(c, 'baque', z.i, .8, .05); ult = [x0 + w + 60, y - T * .33, T * .2, T * .82 * (1 + .25 * pulso(u - .2, .5)), .06 + .5 * pulso(u - .15, .6)]; }); });
  return ult;
};

CENAS.cartoes = c => {   // leque de cartas; a da vez vem para a frente
  const { t, d } = c, n = d.itens.length, k0 = d.desde || 0, larguraC = Math.min(440, 1640 / n - 30), vez = c.q.reduce((a, q, i) => t >= q ? i - k0 : a, -1); cabeca(c); let pose = [140, 880, 34, 90, 0];
  const ordem = d.itens.map((_, i) => i).sort((a, b) => (a === vez) - (b === vez));
  d.itens.forEach((_, i) => { const u = desde(c, i + k0) + .1; if (u > 0) return; const z = t - .3 - i * .09, b = boia(t, i, 9); em(960 + (i - (n - 1) / 2) * (larguraC + 34) + b.dx, 590 + b.dy + entra(z).dy, { esc: .86, rot: b.rot * 2, alfa: entra(z).alfa }, () => { peca(-larguraC / 2, -250, larguraC, 500, 30, c.fundo === INK ? '#2b2738' : tom(c.fundo, -.22), 12); cursor(0, 0, 44, 130, .1 * Math.sin(t * 2 + i), c.fundo === INK ? '#3d3750' : tom(c.fundo, -.34), 0); }); ev('carta', c.T0 + .3 + i * .09, .5); });
  ordem.forEach(i => { const [ic, nome] = d.itens[i], u = desde(c, i + k0) + .1; if (u < 0) return; const g = mola(u, 1.6, .5), cx = 960 + (i - (n - 1) / 2) * (larguraC + 34), b = boia(t, i, 9), des = i === vez ? 1 : 1 - vai((t - (c.q[i + k0 + 1] ?? 1e9)) / .5), e = 1 + .1 * des * sai(u / .3), hC = 500, cor = [BRANCO, tom(COR, .5), AMARELO, tom(COR2, .5), BRANCO][i];
    em(cx + b.dx, 590 + b.dy - 120 * pulso(u, .6) - 26 * des, { rot: (1 - g) * .3 + (i - (n - 1) / 2) * .02 + b.rot, esc: e, ex: Math.max(.04, Math.abs(Math.cos((1 - sai(u / .55)) * Math.PI))) }, () => { peca(-larguraC / 2, -hC / 2, larguraC, hC, 30, cor, 16); x.save(); forma(-larguraC / 2 + 4, -hC / 2 + 4, larguraC - 8, 300, 26); x.clip(); ret(-larguraC / 2, -hC / 2, larguraC, 300, 0, tom(cor, -.1)); for (let j = 0; j < 5; j++) ret(-larguraC / 2 + ((t * 30 + j * 137) % (larguraC + 160)) - 160, -hC / 2 + 26 + j * 56, 120, 22, 11, tom(cor, -.17)); x.restore(); icone(ic, 0, -96, t, { esc: 1.18 * mola(u - .2, 2, .42), rot: .05 * Math.sin(t * 2 + i) }); const ls = quebrar(nome, 46, 'Leitura', larguraC - 50), tm = Math.min(46, ...ls.map(s => caber(s, larguraC - 44, 46, 'Leitura'))); ls.forEach((s, j) => texto(s, 0, 142 + j * 54 - (ls.length - 1) * 27, tm, { f: 'Leitura', al: 'center' })); });
    som(c, 'carta', i + k0); som(c, 'pop', i + k0, .7, .2); if (i === vez) pose = [cx - larguraC / 2 - 16, 380 - 70 * pulso(u, .6), 32, 96, -.2 + .8 * pulso(u, .5)]; });
  return pose;
};

CENAS.resumo = c => {   // as ideias viram linhas de um programa, marcadas uma a uma
  const { t, d } = c, n = d.itens.length, k0 = d.desde || 0, h = Math.min(190, 760 / n), y0 = 560 - n * h / 2; let pose = [170, y0 + h / 2, 34, 96, 0];
  em(960, 540, { rot: -.014 }, () => { x.translate(-960, -540); d.itens.forEach((s, i) => { const u = desde(c, i + k0) + .08, y = y0 + (i + .5) * h, tm = caber(s, 1300, h * .54, FD); ret(230, y + h * .43, 1500 * vai((t - .2 - i * .12) / .7), 6, 3, c.tinta); texto(String(i + 1), 205, y + 20, 54, { f: 'Codigo', cor: c.tinta, al: 'right' }); if (u < 0) return; letras(s, 380, y + tm * .34, tm, { f: FD, cor: c.tinta }, sobeLetra(u, .022)); em(300, y, { esc: mola(u, 2.2, .4), rot: -.06 }, () => { peca(-38, -38, 76, 76, 16, [AMARELO, COR2, VERDE, CORAL][i] === c.fundo ? BRANCO : [AMARELO, COR2, VERDE, CORAL][i], 7); risco([[-18, 2], [-4, 18], [22, -18]], INK, 11, sai((u - .15) / .3)); raios(0, 0, u - .15, c.tinta, 10, 60, 110); }); som(c, 'certo', i + k0, .7, .1); pose = [380 + larg(s, tm, FD) + 50, y, h * .13, h * .62, .4 * pulso(u - .2, .5)]; }); });
  return pose;
};

CENAS.fluxo = c => {
  const { t, d } = c, n = d.nos.length, { q, i: ag } = passoDe(c), px = i => 960 + (i - (n - 1) / 2) * Math.min(620, 1500 / n), py = i => 600 + (i % 2 ? -50 : 50); cabeca(c); let pose = [px(0) - 190, py(0) + 40, 34, 90, 0];
  for (let i = 0; i < n - 1; i++) { const k = vai((t - .7 - i * .15) / .8), pts = curva([px(i) + 130, py(i)], [px(i + 1) - 130, py(i + 1)], 60); x.setLineDash([26, 24]); x.lineDashOffset = -t * 60; risco(pts, c.tinta, 9, k); x.setLineDash([]); }
  d.nos.forEach(([ic, nome], i) => { const u = t - .35 - i * .2, k = mola(u, 1.8, .45), p = d.passos[ag], chega = p && p[1] === i ? t - q[ag] - 1.15 : -1, b = boia(t, i, 7); em(px(i) + b.dx, py(i) + b.dy, { esc: k * (1 + .14 * pulso(chega, .5)), rot: b.rot * 2 }, () => { circ(14, 14, 138, INK); circ(0, 0, 138, [BRANCO, COR2, AMARELO, BRANCO][i] === c.fundo ? BRANCO : [BRANCO, COR2, AMARELO, BRANCO][i]); anel(0, 0, 138, INK, 7); icone(ic, 0, 0, t, { esc: .92 }); raios(0, 0, chega, c.tinta, 14, 160, 230); etiqueta(nome, 0, 185, 40, BRANCO, { rot: -.02 }); }); ev('pop', c.T0 + .4 + i * .2); });
  d.passos.forEach((p, k) => { if (!p) return; const u = t - q[k] - .15, dur = 1, [a, b, s] = p; ev('vento', c.T0 + q[k] + .1); ev('baque', c.T0 + q[k] + 1.15); if (u < 0 || (k < ag && u > dur + .3) || u > dur + 40) return; const pts = curva([px(a), py(a)], [px(b), py(b)], b > a ? 270 : -150), pp = noCaminho(pts, vai(u / dur)), fica = u > dur; if (s) em(pp[0], pp[1] - (fica ? 235 * sai((u - dur) / .4) : 0) * (b > a ? 1 : 1), { rot: fica ? .02 * Math.sin(t * 2) : .12 * Math.sin(u * 9), esc: mola(u + .1, 2.4, .5) }, () => etiqueta(s, 0, 0, 44, AMARELO, { f: 'Codigo' })); pose = [pp[0] - (fica ? 170 : 90 * Math.sign(b - a)), pp[1] + (fica ? 0 : 30), 30, 84, fica ? 0 : .5 * Math.sign(b - a)]; });
  return pose;
};

CENAS.volta = c => {   // a pista: cada volta do laço acende uma marca
  const { t, d } = c, cx = 640, cy = 600, r = 270; cabeca(c); const u = t - 1, n = d.n, ini = c.f[1] ?? 2, vel = d.n === 6 ? 1.6 : Math.max(1, (c.D - ini - 3) / (n + 1)), voltas = Math.max(0, (t - ini) / vel), g = d.n === 6 ? voltas : Math.min(n, voltas), a = g * TAU - Math.PI / 2, i = Math.floor(g);
  em(cx, cy, { esc: mola(t - .3, 1.6, .5) }, () => { circ(16, 16, r + 62, INK); circ(0, 0, r + 62, c.fundo === COR2 ? COR : COR2); anel(0, 0, r + 62, INK, 8); circ(0, 0, r - 62, c.fundo); anel(0, 0, r - 62, INK, 8); x.setLineDash([30, 26]); anel(0, 0, r, BRANCO, 7); x.setLineDash([]); anel(0, 0, r, AMARELO, 26, -Math.PI / 2, -Math.PI / 2 + (g % 1 || (g >= n && d.n !== 6 ? 1 : 0)) * TAU); if (d.n === 6) { ['lê', 'move', 'desenha'].forEach((s, j) => { const an = -Math.PI / 2 + (j + .5) / 3 * TAU, z = t - (c.q[c.d.falas[0].split('|').length + 1 + j] ?? 0); em(Math.cos(an) * (r + 70), Math.sin(an) * (r + 60), { esc: mola(z, 2.2, .45) }, () => etiqueta(s, 0, 0, 46, BRANCO)); }); } texto(d.n === 6 ? (g * 60 / 1.6 | 0) + '' : String(Math.min(n - 1, i)), 0, 60, 190, { f: FD, cor: c.tinta, al: 'center' }); if (d.n === 6) texto('quadros', 0, 110, 40, { f: 'Leitura', cor: c.tinta, al: 'center' }); });
  em(1360, 330, entraCaixa(t - .5), () => { const tm = caber(d.nome, 720, 62, 'Codigo'), w = larg(d.nome, tm, 'Codigo') + 80; peca(-w / 2, -60, w, 116, 22, INK, 12, 0); let p = 0; const co = tintaDe(d.nome, d.n === 6 ? 'csharp' : 'python');[...d.nome].forEach((s, j) => texto(s, -w / 2 + 40 + j * tm * .6, 20, tm, { f: 'Codigo', cor: co[j] })); });
  for (let j = 0; j < n; j++) { const z = t - ini - (d.n === 6 ? j : j) * vel, k = mola(z, 2.2, .45), y = 480 + Math.floor(j / 2) * 150, xx = 1190 + (j % 2) * 340; if (d.n === 6) { em(1360, 640, {}, () => { if (j) return; const f = Math.floor(g * 3); janela(-300, -170, 600, 380, tom(COR, .6)); ret(-300, 130, 600, 78, 0, VERDE); const s = g * 2.2; em(-240 + (s * 150) % 480, 100 - Math.abs(Math.sin(s * 3)) * 130, { rot: Math.sin(s * 3) * .2 }, () => peca(-30, -30, 60, 60, 10, CORAL, 5)); texto('quadro ' + f, 270, -76, 34, { f: 'Codigo', al: 'right' }); }); } else { linhaRet(xx - 150, y - 55, 300, 110, 20, c.tinta, 5); if (z > 0) em(xx, y, { esc: k, rot: (1 - k) * .4 }, () => { peca(-150, -55, 300, 110, 20, [AMARELO, BRANCO, COR][j % 3] === c.fundo ? BRANCO : [AMARELO, BRANCO, COR][j % 3], 9); texto('i = ' + j, 0, 20, 58, { f: 'Codigo', al: 'center' }); }); } ev('marca', c.T0 + ini + j * vel); }
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 40, 104, a + Math.PI + .2];
};
const entraCaixa = t => { const k = mola(t, 1.8, .5); return { esc: Math.max(0, k), rot: (1 - k) * .2 }; };

CENAS.final = c => {   // o cursor escreve a primeira linha; a marca fecha
  const { t, D } = c, m = D - 3.6, k = vai((t - m) / .9); x.save(); const frase = 'Agora é a sua vez', tm = 150, dig = (t - .5) / .06, n = cl(Math.floor(dig), 0, frase.length);
  em(960, 560 - 700 * k, { rot: -.02 }, () => { const w = larg(frase, tm, FD), t2 = Math.min(tm, tm * 1620 / w); texto('1', -larg(frase, t2, FD) / 2 - 40, 40, t2 * .7, { f: 'Codigo', cor: c.tinta === INK ? tom(c.fundo, -.35) : '#5d5870', al: 'right' }); letras(frase.slice(0, n), -larg(frase, t2, FD) / 2, 40, t2, { f: FD, cor: c.tinta }, i => ({ esc: mola(dig * .06 - i * .06 + .02, 3, .45) })); });
  for (let i = 0; i < frase.length; i++) frase[i] !== ' ' && ev('tecla', c.T0 + .5 + i * .06);
  const w = larg(frase, tm, FD), t2 = Math.min(tm, tm * 1620 / w), px = 960 - larg(frase, t2, FD) / 2 + larg(frase.slice(0, n), t2, FD) + 40, u = t - m - .35;
  if (k > 0) { fundoFinal(t, k); em(960, 470, { esc: mola(u, 1.5, .5) * 1.25 }, () => { ret(-190 + 18, -190 + 18, 380, 380, 86, 'rgba(0,0,0,.5)'); ret(-190, -190, 380, 380, 86, INK); linhaRet(-190, -190, 380, 380, 86, BRANCO, 6); x.scale(.742, .742); x.beginPath();[[-148, -60], [-38, -144], [44, -144], [44, 144], [-48, 144], [-48, -32], [-148, 32]].forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = BRANCO; x.fill(); });
    letras('Primeira Linha', 960, 840, 110, { cor: BRANCO, al: 'center' }, sobeLetra(u - .3, .03)); const e = sai((u - .9) / .4); em(960, 915, { alfa: e }, () => texto('Disponível no GitHub', 0, 0, 44, { f: 'Leitura', cor: BRANCO, al: 'center' })); ev('marcaFinal', c.T0 + m + .45); confete(u - .5, 960, 470, 70, 5); }
  x.restore(); const lx = 960 + 113 * .742 * 1.25, ly = 470; return [mix(px, lx, k), mix(545, ly, k) - 160 * Math.sin(Math.PI * k), mix(t2 * .2, 46 * .742 * 1.25, k), mix(t2 * .85, 328 * .742 * 1.25, k), .6 * Math.sin(Math.PI * k), k > .9];
};
const fundoFinal = (t, k) => { x.save(); x.beginPath(); x.rect(0, H * (1 - k), W, H); x.clip(); fundo(INK, 'linhas', t); x.restore(); ret(0, H * (1 - k) - 16, W, 16, 0, COR); };
