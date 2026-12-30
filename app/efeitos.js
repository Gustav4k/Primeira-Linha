// Movimento e som. O personagem do app é o cursor amarelo da logo: ele marca o menu, troca de tela e comemora.
const dorme = ms => new Promise(r => setTimeout(r, ms * (comMovimento() ? 1 / ajustes.ritmo : 0)));

/* ---------- Som: pequenos toques de madeira, feitos na hora ---------- */
let audio;
function toque(f, quando, forca, cai = 26) {
  const t = audio.currentTime + quando, o = audio.createOscillator(), g = audio.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .012);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(forca, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + 3.2 / cai);
  o.connect(g).connect(audio.saida); o.start(t); o.stop(t + 3.4 / cai);
}
const SONS = {
  tecla: () => toque(900 + Math.random() * 500, 0, .10, 90), clique: () => { toque(520, 0, .28, 50); toque(780, .035, .16, 60); }, vira: () => { toque(300, 0, .3, 30); toque(450, .06, .2, 34); },
  falta: () => { toque(240, 0, .35, 20); toque(180, .11, .35, 16); }, acerto: () => [523, 659, 784, 1047].forEach((f, i) => toque(f, i * .075, .34, 14)), dica: () => { toque(660, 0, .25, 22); toque(990, .09, .2, 20); },
};
let ultimaTecla = 0;
function som(qual) {
  if (!ajustes.volume || document.hidden) return;
  if (qual === 'tecla') { if (performance.now() - ultimaTecla < 35) return; ultimaTecla = performance.now(); }
  if (!audio) { audio = new AudioContext(); audio.saida = audio.createGain(); audio.saida.connect(audio.destination); }
  audio.saida.gain.value = (ajustes.volume / 100) ** 1.6;
  if (audio.state === 'suspended') audio.resume();
  SONS[qual]();
}

/* ---------- Entrada dos elementos quando aparecem na tela ---------- */
const olho = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
function animarEntrada(raiz) {
  raiz.querySelectorAll('[data-entra]').forEach(el => {
    const irmaos = [...el.parentElement.children].filter(x => x.hasAttribute('data-entra'));
    el.style.setProperty('--i', Math.min(irmaos.indexOf(el), 14));
    olho.observe(el);
  });
  raiz.querySelectorAll('[data-letras]').forEach(el => {
    let n = 0;
    const troca = no => { if (no.nodeType === 3) { const f = document.createDocumentFragment(); for (const palavra of no.data.split(/(\s+)/)) { if (!palavra.trim()) { f.append(palavra); continue; } const p = document.createElement('span'); p.className = 'palavra'; for (const l of palavra) { const s = document.createElement('span'); s.className = 'letra'; s.textContent = l; s.style.setProperty('--l', n++); p.append(s); } f.append(p); } no.replaceWith(f); } else [...no.childNodes].forEach(troca); };
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent);
    [...el.childNodes].forEach(troca);
  });
  raiz.querySelectorAll('[data-conta]').forEach(el => {
    const fim = +el.dataset.conta;
    if (!comMovimento() || !fim) { el.textContent = fim; return; }
    const t0 = performance.now(), dur = 900 / ajustes.ritmo;
    (function passo(t) { const u = Math.min(1, Math.max(0, (t - t0) / dur)); el.textContent = Math.round(fim * (1 - (1 - u) ** 4)); if (u < 1 && el.isConnected) requestAnimationFrame(passo); })(t0);
  });
}

/* ---------- Troca de tela: o cursor cresce, cobre tudo e sai pelo outro lado ---------- */
const cortina = document.getElementById('cortina');
let trocando = null;
async function trocarTela(monta, cor) {
  if (!comMovimento() || ajustes.passagem === 'nenhuma' || !trocarTela.ja) { trocarTela.ja = true; monta(); return; }
  trocando?.();
  let vale = true;
  trocando = () => { vale = false; };
  const dur = 300 / ajustes.ritmo, vira = ajustes.passagem;
  if (vira === 'suave' || ajustes.movimento === 'leve') {
    const app = document.getElementById('app');
    await app.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur * .4, fill: 'forwards' }).finished;
    if (vale) { monta(); app.getAnimations().forEach(a => a.effect.target === app && a.cancel()); app.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur }); }
    return;
  }
  cortina.style.background = cor || 'var(--destaque)';
  cortina.hidden = false;
  await cortina.animate([{ clipPath: 'inset(42% 100% 42% -3%)' }, { clipPath: 'inset(20% 60% 20% 0)', offset: .45 }, { clipPath: 'inset(0 0 0 0)' }], { duration: dur * 1.2, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished;
  if (!vale) return;
  monta();
  await cortina.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: dur * 1.3, easing: 'cubic-bezier(.6,0,.1,1)', fill: 'forwards' }).finished;
  if (vale) cortina.hidden = true;
}

/* ---------- Festa: confete de símbolos de código ---------- */
function festa(origem, cores) {
  if (!ajustes.confete || !comFesta()) return;
  const tela = document.createElement('canvas'), c = tela.getContext('2d'), dpr = devicePixelRatio;
  tela.className = 'confete'; tela.width = innerWidth * dpr; tela.height = innerHeight * dpr;
  document.body.append(tela); c.scale(dpr, dpr);
  const r = origem.getBoundingClientRect(), x = r.left + r.width / 2, y = Math.min(innerHeight - 40, Math.max(60, r.top + 20)), S = ['{', '}', ';', '( )', '1', '=', '<', '>', '#', '+', '"', '▍', '▍', '▍'];
  const ps = Array.from({ length: 90 }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - .5) * 2.3, v = 380 + Math.random() * 680; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: Math.random() * 6, vg: (Math.random() - .5) * 11, s: S[i % S.length], t: 15 + Math.random() * 24, cor: cores[i % cores.length] }; });
  let antes = performance.now(); const inicio = antes;
  (function passo(t) {
    const dt = Math.min(.033, (t - antes) / 1000); antes = t;
    c.clearRect(0, 0, innerWidth, innerHeight);
    const vida = (t - inicio) / 2100;
    for (const p of ps) { p.vy += 1500 * dt; p.vx *= 1 - .9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.vg * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.g); c.globalAlpha = Math.min(1, (1 - vida) * 3); c.fillStyle = p.cor; c.font = `700 ${p.t}px Codigo, monospace`; c.fillText(p.s, 0, 0); c.restore(); }
    vida < 1 ? requestAnimationFrame(passo) : tela.remove();
  })(antes);
}

/* ---------- Fundo vivo: linhas de código passando devagar ---------- */
const fundo = document.getElementById('fundo'), pincel = fundo.getContext('2d');
let linhasFundo = [], ultimoFundo = 0, mouseX = -999, mouseY = -999;
function prepararFundo() {
  const dpr = Math.min(1.5, devicePixelRatio);
  fundo.width = innerWidth * dpr; fundo.height = innerHeight * dpr; pincel.setTransform(dpr, 0, 0, dpr, 0, 0);
  linhasFundo = Array.from({ length: Math.ceil(innerHeight / 34) }, (_, i) => {
    let x = -Math.random() * 200; const blocos = [];
    while (x < innerWidth * 1.4) { const w = 14 + Math.random() ** 2 * 170; blocos.push([x, w]); x += w + 12 + (Math.random() < .2 ? 180 : 0); }
    return { y: i * 34 + 12, v: (i % 2 ? 1 : -1) * (5 + Math.random() * 12), d: Math.random() * 500, larg: x, blocos };
  });
}
function pintarFundo(t) {
  requestAnimationFrame(pintarFundo);
  if (document.hidden || ajustes.fundo === 'nada' || t - ultimoFundo < 33) return;
  if (!comMovimento() && ultimoFundo && !pintarFundo.sujo) return;
  const dt = Math.min(.1, (t - ultimoFundo) / 1000); ultimoFundo = t; pintarFundo.sujo = false;
  pincel.clearRect(0, 0, innerWidth, innerHeight);
  pincel.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--texto');
  if (ajustes.fundo === 'pontos') {
    for (let y = 20; y < innerHeight; y += 34) for (let x = 20; x < innerWidth; x += 34) { const d = Math.hypot(x - mouseX, y - mouseY), onda = .5 + .5 * Math.sin(x * .012 + y * .017 + t * .0011), r = 1 + onda * 1.2 + Math.max(0, 1 - d / 170) * 4.5; pincel.globalAlpha = .05 + Math.max(0, 1 - d / 170) * .16; pincel.beginPath(); pincel.arc(x, y, r, 0, 7); pincel.fill(); }
    return;
  }
  for (const l of linhasFundo) {
    if (comMovimento()) l.d += l.v * dt * ajustes.ritmo;
    const perto = Math.max(0, 1 - Math.abs(l.y - mouseY) / 90);
    for (const [x, w] of l.blocos) { const px = ((x + l.d) % l.larg + l.larg) % l.larg - 200; pincel.globalAlpha = .028 + perto * .05; pincel.beginPath(); pincel.roundRect(px, l.y, w, 9, 4); pincel.fill(); }
  }
}
addEventListener('resize', () => { prepararFundo(); pintarFundo.sujo = true; });
addEventListener('pointermove', e => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });
prepararFundo(); requestAnimationFrame(pintarFundo);

/* ---------- Toque em botões: a cor nasce onde o mouse encostou ---------- */
document.addEventListener('pointerover', e => { const b = e.target.closest?.('.botao, .discreto, .ladrilho, .passos a, .faixas a'); if (b && !b.contains(e.relatedTarget)) { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px'); } });
document.addEventListener('click', e => { if (e.target.closest?.('button, a, summary, [role=switch], input[type=radio]')) som('clique'); }, true);

// Escreve um texto letra por letra, como se alguém digitasse. Devolve uma função que para.
function digitar(alvo, codigo, pinta, aoFim = () => {}) {
  let i = 0, vivo = true;
  if (!comMovimento()) { alvo.innerHTML = pinta(codigo); aoFim(); return () => {}; }
  (function passo() {
    if (!vivo || !alvo.isConnected) return;
    i = Math.min(codigo.length, i + (codigo[i] === ' ' ? 2 : 1));
    alvo.innerHTML = pinta(codigo.slice(0, i)) + '<span class="cursor"></span>';
    if (i % 2) som('tecla');
    if (i >= codigo.length) return setTimeout(() => { if (vivo) { alvo.innerHTML = pinta(codigo); aoFim(); } }, 400);
    setTimeout(passo, (codigo[i - 1] === '\n' ? 170 : 24 + Math.random() * 34) / ajustes.ritmo);
  })();
  return () => { vivo = false; };
}
