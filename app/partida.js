// Janela, atualizações, endereços e a partida do app.
document.querySelectorAll('[data-janela]').forEach(b => b.addEventListener('click', () => ponte.janela(b.dataset.janela)));
ponte.aoJanela(({ max, cheia }) => { document.documentElement.classList.toggle('maximizada', max); document.documentElement.classList.toggle('cheia', cheia); });

/* ---------- Atualizações ---------- */
let nova = null, adiada = null, baixandoNova = false;
const dataBonita = d => /^\d{4}-\d\d-\d\d$/.test(d) ? new Date(d + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
function mostrarEstadoNova(t) {
  const e = el('estado-nova');
  if (e) e.textContent = t || (nova ? `A versão ${nova.versao} está disponível.` : '');
  el('tem-nova').hidden = !nova;
}
async function procurarNova(pediu) {
  if (baixandoNova) return;
  const b = el('procurar');
  if (pediu && b) { b.disabled = true; b.innerHTML = `${CARREGA}Procurando...`; }
  try {
    nova = await ponte.procurar();
    mostrarEstadoNova(pediu && !nova ? 'É a mais nova.' : '');
    if (nova && (pediu || (nova.versao !== adiada && !caixa.open))) avisarNova();
  } catch { if (pediu) mostrarEstadoNova('Não consegui falar com o GitHub. Confira a internet.'); }
  if (pediu && b) { b.disabled = false; b.textContent = 'Procurar atualizações'; }
}
async function avisarNova() {
  const lista = (t, l) => l.length ? `<h3>${t}</h3><ul>${l.map((x, i) => `<li style="--i:${i}">${texto(x)}</li>`).join('')}</ul>` : '';
  const n = nova;
  const resposta = perguntar(`
    <p class="selo-nova">${escapar(n.versao)}</p><h2>Chegou uma versão nova</h2>
    <p class="nota">${[dataBonita(n.data), n.tamanho ? Math.round(n.tamanho / 1e6) + ' MB' : ''].filter(Boolean).join(' · ')}. Você está na ${escapar(sobre.versao)}.</p>
    <div class="novidades" tabindex="0">${lista('O que há de novo', n.novidades)}${lista('O que foi consertado', n.correcoes)}</div>`, [['sim', 'Baixar e instalar'], ['', 'Agora não']]);
  caixa.className = 'atualizacao';
  som('dica');
  if (await resposta !== 'sim') { adiada = n.versao; return; }
  baixandoNova = true;
  caixa.className = 'atualizacao';
  caixa.innerHTML = `<h2>Baixando a ${escapar(n.versao)}</h2><div class="medidor" role="progressbar" aria-label="Download" aria-valuemin="0" aria-valuemax="100"><i></i></div><p id="quanto">0%</p><p class="nota">O app fecha, se atualiza e abre de novo sozinho. Seu progresso continua aqui.</p>`;
  const prende = e => e.preventDefault();
  caixa.addEventListener('cancel', prende);
  caixa.showModal();
  try { await ponte.baixar(); el('quanto').textContent = 'Instalando...'; } catch (e) {
    baixandoNova = false;
    caixa.removeEventListener('cancel', prende);
    caixa.close();
    recado('A atualização não foi baixada: ' + String(e.message).replace(/^Error invoking remote method '\w+': (Error: )?/, ''), true);
  }
}
ponte.aoBaixar(p => { const m = caixa.querySelector('.medidor'); if (!m) return; m.style.setProperty('--p', p); m.setAttribute('aria-valuenow', Math.round(p * 100)); el('quanto').textContent = Math.round(p * 100) + '%'; });
el('tem-nova').addEventListener('click', () => { if (!caixa.open) avisarNova(); });

/* ---------- Endereços ---------- */
const menu = el('menu'), marcador = el('marcador');
function marcarMenu(qual) {
  const links = [...menu.querySelectorAll('a')], a = links.find(x => x.getAttribute('href') === qual);
  links.forEach(x => x === a ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  marcador.style.opacity = a ? 1 : 0;
  if (a) { marcador.style.width = a.offsetWidth - 20 + 'px'; marcador.style.translate = a.offsetLeft + 10 + 'px 0'; }
}
new ResizeObserver(() => { const a = menu.querySelector('[aria-current]'); if (a) marcarMenu(a.getAttribute('href')); }).observe(menu);

let primeiraVez = true;
function rota() {
  let hash = decodeURIComponent(location.hash.slice(1));
  const [pagina, resto] = hash.split('/'), aula = AULAS.find(a => a.id === hash);
  const t = TRILHA[resto];
  const [monta, cor, qual, lang] =
    aula ? [() => telaAula(aula), aula.trilha.cor, '', aula.lang] :
    pagina === 't' && t ? [() => telaLinguagem(t), t.cor, ''] :
    pagina === 'video' && t && VIDEOS[resto] ? [() => telaVideo(t), t.cor, '#videos'] :
    pagina === 'videos' ? [telaVideos, null, '#videos'] :
    pagina === 'rascunho' ? [() => telaRascunho(resto), t?.cor, '#rascunho', t?.lang] :
    pagina === 'dicionario' ? [telaDicionario, null, '#dicionario'] :
    pagina === 'ajustes' ? [telaAjustes, null, '#ajustes'] : [telaInicial, null, '#'];
  marcarMenu(qual);
  trocarTela(() => {
    largarTela();
    largarTela = () => {};
    desligarMotores(lang);
    monta();
    rolagem.scrollTop = 0;
    animarEntrada(app);
    if (!primeiraVez) app.querySelector('h1').focus({ preventScroll: true });
    primeiraVez = false;
  }, cor);
}
addEventListener('hashchange', rota);

(async () => {
  try { [sobre, VIDEOS, baixados] = await Promise.all([ponte.sobre(), fetch('videos/videos.json').then(r => r.json()).then(j => j.videos), ponte.videos()]); } catch (e) { console.error(e); }
  if (!location.hash && ajustes.abrir === 'continuar' && progresso.ultima) history.replaceState(null, '', '#' + aulaSeguinte().id);
  if (!location.hash && ajustes.abrir === 'rascunho') history.replaceState(null, '', '#rascunho');
  await document.fonts.ready;
  rota();
  if (sobre.teste) return;
  if (ajustes.autoProcurar) setTimeout(procurarNova, 4000);
  setInterval(() => { if (ajustes.autoProcurar) procurarNova(); }, 60000);
})();
