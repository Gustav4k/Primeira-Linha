// Início, linguagem, vídeos, rascunho, dicionário e ajustes.
let VIDEOS = {};
const tempo = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const minutos = s => { const m = Math.floor(s / 60), r = Math.floor(s % 60); return `${m} min${r ? ' ' + r + ' s' : ''}`; };

/* ---------- Início ---------- */
const OLA = {
  js: 'const nome = "mundo";\nconsole.log("Olá, " + nome);', python: 'for i in range(3):\n    print("Olá, mundo!")', html: '<h1>Olá, mundo!</h1>\n<p>Minha primeira página.</p>', css: 'h1 {\n  color: tomato;\n  font-size: 64px;\n}',
  ts: 'const nome: string = "mundo";\nconsole.log("Olá, " + nome);', sql: "SELECT nome, idade\nFROM pessoas\nWHERE idade >= 12;", java: 'public static void main(String[] args) {\n  System.out.println("Olá, mundo!");\n}', c: 'int main(void) {\n  printf("Olá, mundo!\\n");\n  return 0;\n}',
  cpp: 'int main() {\n  cout << "Olá, mundo!" << endl;\n}', csharp: 'static void Main() {\n  Console.WriteLine("Olá, mundo!");\n}', php: '<?php\n$nome = "mundo";\necho "Olá, $nome!";', go: 'func main() {\n\tfmt.Println("Olá, mundo!")\n}',
};
function telaInicial() {
  document.title = 'Primeira Linha';
  const total = s => AULAS.filter(a => situacao(a.id) === s).length;
  const comecou = AULAS.some(a => a.id === progresso.ultima), alvo = aulaSeguinte();
  app.innerHTML = `
    <header class="abertura">
      <div class="abertura-nome">
        <h1 tabindex="-1" aria-label="Primeira Linha"><span class="linha-1" aria-hidden="true">1</span><span data-letras aria-hidden="true">Primeira</span><br><span data-letras aria-hidden="true">Linha</span><span class="cursor" aria-hidden="true"></span></h1>
        <p data-entra>Aprenda a programar escrevendo. Leia um pouco, tente, erre à vontade e veja na hora o que faltou.</p>
        <a class="botao" data-entra href="#${alvo.id}">${comecou ? 'Continuar' : 'Começar'}: ${escapar(alvo.titulo)}</a>
      </div>
      <div class="maquina" aria-hidden="true" data-entra><p class="maquina-nome"></p><pre class="codigo"><code></code></pre></div>
    </header>
    <main class="inicio">
      <dl class="legenda" aria-label="Seu progresso">
        <div data-entra><dt><span class="barra sozinho"></span>Fiz sem ver a resposta</dt><dd data-conta="${total('sozinho')}"></dd></div>
        <div data-entra><dt><span class="barra vi"></span>Vi a resposta</dt><dd data-conta="${total('vi')}"></dd></div>
        <div data-entra><dt><span class="barra nada"></span>Ainda não fiz</dt><dd data-conta="${total('nada')}"></dd></div>
      </dl>
      <h2 class="chamada" data-letras>Escolha uma linguagem</h2>
      <ul class="cartazes">${TRILHAS.map((t, i) => `
        <li data-entra><a class="cartaz ladrilho" href="#t/${t.lang}" style="--cor:${t.cor};--giro:${[-1.2, .8, -.5, 1.3][i % 4]}deg">
          <span class="sinal" aria-hidden="true">${escapar(t.sinal)}</span>
          <strong>${t.nome}</strong><span class="cartaz-uso">${t.uso}</span>
          <span class="onda" aria-hidden="true">${onda(t)}</span>
          <span class="cartaz-pe"><span>${t.nivel}</span><span>${feitas(t.aulas)} de ${t.aulas.length}</span></span>
        </a></li>`).join('')}</ul>
    </main>
    <footer class="rodape"><p>De 30 a 40 minutos por dia bastam. Voltar amanhã vale mais do que correr hoje.</p></footer>`;

  const maquina = app.querySelector('.maquina'), alvoCodigo = maquina.querySelector('code');
  let i = 0, vivo = true, parar = () => {}, relogio;
  const proxima = () => {
    const t = TRILHAS[i++ % TRILHAS.length];
    maquina.style.setProperty('--cor', t.cor);
    maquina.querySelector('.maquina-nome').textContent = t.nome;
    const volume = ajustes.volume; ajustes.volume = 0; // a abertura digita sozinha, sem barulho
    parar = digitar(alvoCodigo, OLA[t.lang], c => colorir(c, t.lang), () => { if (vivo && comMovimento()) relogio = setTimeout(proxima, 2200 / ajustes.ritmo); });
    ajustes.volume = volume;
  };
  proxima();
  largarTela = () => { vivo = false; clearTimeout(relogio); parar(); };
  inclinar(app);
}

// Os cartazes acompanham o mouse, como papel solto.
function inclinar(raiz) {
  raiz.querySelectorAll('.ladrilho').forEach(c => {
    c.addEventListener('pointermove', e => {
      if (!comFesta()) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 11).toFixed(2) + 'deg');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
}

/* ---------- Linguagem ---------- */
function telaLinguagem(t) {
  document.title = t.nome;
  const alvo = aulaSeguinte(t.aulas), v = VIDEOS[t.lang];
  app.innerHTML = `
    <div class="linguagem" data-lang="${t.lang}" style="--cor:${t.cor}">
      <header class="lingua-topo">
        <span class="sinal gigante" aria-hidden="true">${escapar(t.sinal)}</span>
        <h1 tabindex="-1" data-letras>${t.nome}</h1>
        <p data-entra>${t.resumo}</p>
        <dl data-entra><div><dt>Nasceu em</dt><dd>${t.ano}</dd></div><div><dt>Serve para</dt><dd>${t.uso}</dd></div><div><dt>Quando estudar</dt><dd>${t.nivel}</dd></div></dl>
        <div class="acoes" data-entra><a class="botao" href="#${alvo.id}">${feitas(t.aulas) ? 'Continuar' : 'Começar'}: ${escapar(alvo.titulo)}</a><a class="discreto" href="#rascunho/${t.lang}">Abrir um rascunho</a></div>
        <div class="onda" aria-hidden="true">${onda(t)}</div>
      </header>
      <main class="lingua-corpo">
        ${v ? `<section class="lingua-video" data-entra>${cartaoVideo(t, v)}</section>` : ''}
        <section><h2 data-letras>Aulas</h2><ol class="faixas">${t.aulas.map(a => `<li data-entra><a href="#${a.id}"><span class="barra ${situacao(a.id)}"></span><span>${escapar(a.titulo)}${a.prova && !/desafio/i.test(a.titulo) ? ' <small>desafio</small>' : ''}</span><span class="so-leitor">: ${SITUACOES[situacao(a.id)]}</span></a></li>`).join('')}</ol></section>
        <section><h2 data-letras>Para consultar</h2><p class="nota" data-entra>As palavras que mais aparecem em ${t.nome}.</p><dl class="cola">${Object.entries(DICIONARIO[t.lang]).map(([p, d]) => verbete(p, d, t.lang)).join('')}</dl></section>
      </main>
    </div>`;
}
const verbete = (p, [diz, ex], lang) => `<div data-entra style="--cor:${TRILHA[lang].cor}"><dt><code>${escapar(p)}</code></dt><dd>${texto(diz)}<code class="amostra">${colorir(ex, lang)}</code></dd></div>`;

/* ---------- Vídeos ---------- */
const cartaoVideo = (t, v) => `<a class="cartao-video ladrilho" href="#video/${t.lang}" style="--cor:${t.cor}"><span class="capa"><img src="videos/${v.capa}" alt="" width="960" height="540"><span class="tocar" aria-hidden="true"></span><span class="dura">${tempo(v.duracao)}</span></span><strong>${escapar(v.titulo)}</strong><span>${t.nome} · ${minutos(v.duracao)}</span></a>`;
let baixados = {};
function telaVideos() {
  document.title = 'Vídeos';
  const lista = TRILHAS.filter(t => VIDEOS[t.lang]), faltam = lista.filter(t => !baixados[t.lang]);
  app.innerHTML = `
    <header class="topo-simples"><h1 tabindex="-1" data-letras>Vídeos</h1><p data-entra>Um para cada linguagem: de onde veio, para que serve e como é a cara do código. Cada vídeo é baixado uma vez e depois toca sem internet.</p>
      ${faltam.length ? `<div data-entra><button type="button" class="discreto" id="todos">Baixar ${faltam.length === lista.length ? 'todos' : 'os que faltam'} (${Math.round(faltam.reduce((n, t) => n + VIDEOS[t.lang].tamanho, 0) / 1e6)} MB)</button></div>` : ''}</header>
    <main class="lista-videos">${lista.map(t => `<div data-entra>${cartaoVideo(t, VIDEOS[t.lang])}</div>`).join('')}</main>`;
  inclinar(app);
  el('todos')?.addEventListener('click', async e => {
    const b = e.currentTarget;
    b.disabled = true;
    for (const [i, t] of faltam.entries()) {
      ouvinteVideo = p => { if (b.isConnected) b.innerHTML = `${CARREGA}Baixando ${i + 1} de ${faltam.length}: ${Math.round(p * 100)}%`; };
      try { await ponte.baixarVideo(t.lang); baixados[t.lang] = true; } catch { b.disabled = false; b.textContent = 'Tentar de novo'; return recado('O download parou. Confira a internet e tente de novo.', true); }
    }
    if (b.isConnected) { b.textContent = 'Tudo baixado'; }
    recado('Todos os vídeos estão neste computador.');
  });
}
let ouvinteVideo = () => {};
window.ponte?.aoVideo(({ p }) => ouvinteVideo(p));

function telaVideo(t) {
  const v = VIDEOS[t.lang];
  document.title = v.titulo;
  app.innerHTML = `
    <div class="cinema" style="--cor:${t.cor}">
      <a class="volta" href="#videos" data-entra>Todos os vídeos</a>
      <h1 tabindex="-1" data-letras>${escapar(v.titulo)}</h1>
      <div class="player" id="player" data-entra>
        <video id="filme" preload="metadata" poster="videos/${v.capa}" playsinline><track kind="captions" srclang="pt-BR" label="Português" src="videos/${v.legendas}"></video>
        <p id="legenda" aria-hidden="true"></p>
        <button type="button" id="grande" class="tocar" aria-label="Tocar o vídeo"></button>
        <div class="controles" hidden>
          <button type="button" id="toca" aria-label="Tocar ou pausar"></button>
          <div class="linha-tempo"><input type="range" id="ponto" min="0" max="${v.duracao}" step="0.1" value="0" aria-label="Ponto do vídeo">${v.capitulos.map(c => `<i style="left:${c.t / v.duracao * 100}%"></i>`).join('')}</div>
          <output id="relogio">0:00 / ${tempo(v.duracao)}</output>
          <label class="volume">Som <input type="range" id="vol" min="0" max="1" step="0.05" value="1" aria-label="Volume do vídeo"></label>
          <button type="button" id="leg" aria-pressed="${ajustes.legendas}">Legenda</button>
          <button type="button" id="vel">${String(ajustes.velocidade).replace('.', ',')}x</button>
          <button type="button" id="cheia">Tela cheia</button>
        </div>
      </div>
      <h2>Partes do vídeo</h2>
      <ol class="capitulos">${v.capitulos.map((c, i) => `<li data-entra><button type="button" data-t="${c.t}"><time>${tempo(c.t)}</time>${escapar(c.nome)}</button></li>`).join('')}</ol>
      <div class="acoes" data-entra><a class="botao" href="#${aulaSeguinte(t.aulas).id}">Agora é a sua vez: ${escapar(aulaSeguinte(t.aulas).titulo)}</a></div>
    </div>`;
  const filme = el('filme'), player = el('player'), grande = el('grande'), controles = player.querySelector('.controles');
  let viva = true, pronto = false, some;
  largarTela = () => { viva = false; ouvinteVideo = () => {}; filme.pause(); filme.removeAttribute('src'); filme.load(); if (document.fullscreenElement) document.exitFullscreen(); };
  async function preparar() {
    if (pronto) return true;
    if (!baixados[t.lang]) {
      grande.disabled = true;
      grande.classList.add('baixando');
      grande.innerHTML = '<span>0%</span>';
      ouvinteVideo = p => { if (!viva) return; grande.style.setProperty('--p', p); grande.innerHTML = `<span>${Math.round(p * 100)}%</span>`; };
      try { await ponte.baixarVideo(t.lang); baixados[t.lang] = true; }
      catch (e) { if (viva) { grande.disabled = false; grande.classList.remove('baixando'); grande.innerHTML = ''; recado('O vídeo não pôde ser baixado. Confira a internet e tente de novo.', true); } return false; }
      if (!viva) return false;
      grande.disabled = false;
    }
    grande.hidden = true; controles.hidden = false;
    filme.src = 'app://video/' + v.arquivo;
    filme.playbackRate = filme.defaultPlaybackRate = ajustes.velocidade;
    return pronto = true;
  }
  const alterna = async () => { if (await preparar()) filme.paused ? filme.play() : filme.pause(); };
  const pular = async s => { if (await preparar()) { filme.currentTime = s; filme.play(); } };
  grande.addEventListener('click', alterna);
  el('toca').addEventListener('click', alterna);
  filme.addEventListener('click', alterna);
  const estado = () => player.classList.toggle('tocando', !filme.paused);
  filme.addEventListener('play', estado); filme.addEventListener('pause', estado);
  filme.addEventListener('error', () => { if (viva && filme.src) recado('Este vídeo não abriu. Apague os vídeos baixados em Ajustes e tente de novo.', true); });
  filme.addEventListener('timeupdate', () => {
    el('ponto').value = filme.currentTime;
    el('ponto').style.setProperty('--p', filme.currentTime / v.duracao * 100 + '%');
    el('relogio').textContent = `${tempo(filme.currentTime)} / ${tempo(v.duracao)}`;
    const agora = v.capitulos.findLastIndex(c => c.t <= filme.currentTime + .2);
    app.querySelectorAll('.capitulos li').forEach((li, i) => li.classList.toggle('agora', i === agora));
  });
  el('ponto').addEventListener('input', e => { filme.currentTime = +e.target.value; });
  el('vol').addEventListener('input', e => { filme.volume = +e.target.value; });
  el('cheia').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : player.requestFullscreen());
  el('vel').addEventListener('click', () => { const l = [.75, 1, 1.25, 1.5], n = l[(l.indexOf(ajustes.velocidade) + 1) % l.length]; mudarAjuste('velocidade', n); filme.playbackRate = filme.defaultPlaybackRate = n; el('vel').textContent = String(n).replace('.', ',') + 'x'; });
  const faixa = filme.textTracks[0], legenda = el('legenda');
  const legendar = () => { const c = faixa.activeCues?.[0]; legenda.innerHTML = c && ajustes.legendas ? `<span>${escapar(c.text)}</span>` : ''; };
  faixa.mode = 'hidden';
  faixa.addEventListener('cuechange', legendar);
  el('leg').addEventListener('click', () => { mudarAjuste('legendas', !ajustes.legendas); el('leg').setAttribute('aria-pressed', ajustes.legendas); legendar(); });
  app.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { pular(+b.dataset.t); rolagem.scrollTo({ top: 0, behavior: comMovimento() ? 'smooth' : 'auto' }); }));
  player.addEventListener('pointermove', () => { player.classList.remove('quieto'); clearTimeout(some); some = setTimeout(() => player.classList.add('quieto'), 2200); });
  player.addEventListener('keydown', e => { if (e.target.matches('input')) return; const s = { ArrowRight: 5, ArrowLeft: -5 }[e.key]; if (s && pronto) { e.preventDefault(); filme.currentTime += s; } });
}

/* ---------- Rascunho: escrever o que quiser, em qualquer linguagem ---------- */
const COMECOS = {
  js: '// Escreva o que quiser e rode.\nfor (let i = 1; i <= 5; i++) {\n  console.log("▍".repeat(i));\n}\n', python: '# Escreva o que quiser e rode.\nfor i in range(1, 6):\n    print("▍" * i)\n', ts: 'type Bicho = { nome: string; patas: number };\nconst lista: Bicho[] = [{ nome: "gato", patas: 4 }, { nome: "arara", patas: 2 }];\nfor (const b of lista) console.log(b.nome, b.patas);\n',
  html: '<style>\n  body { background: #17151f; color: white; font-family: sans-serif; text-align: center; }\n  button { font-size: 24px; padding: 12px 24px; }\n</style>\n<h1>Minha página</h1>\n<button id="b">Clique</button>\n<script>\n  let n = 0;\n  document.querySelector("#b").addEventListener("click", () => {\n    n++;\n    document.querySelector("#b").textContent = n + " cliques";\n  });\n</script>\n',
  css: 'h1 {\n  color: tomato;\n  font-size: 48px;\n}\n\nbutton {\n  background: #17151f;\n  color: white;\n  padding: 12px 24px;\n  border-radius: 99px;\n}\n',
  sql: "CREATE TABLE plantas (nome TEXT, regas INTEGER);\nINSERT INTO plantas VALUES ('samambaia', 3), ('cacto', 1), ('hortelã', 5);\nSELECT nome, regas FROM plantas ORDER BY regas DESC;\n",
};
const comecoDe = lang => COMECOS[lang] || TRILHA[lang].aulas[0].exemplo.codigo;
const HTML_DO_CSS = '<h1>Título</h1>\n<p>Um parágrafo com <a href="#">um link</a>.</p>\n<ul><li>Um</li><li>Dois</li></ul>\n<button>Botão</button>';
function telaRascunho(lang) {
  const t = TRILHA[lang] || TRILHA[progresso.rascunho] || TRILHA.js;
  lang = t.lang;
  progresso.rascunho = lang;
  document.title = 'Rascunho';
  const visual = lang === 'html' || lang === 'css';
  app.innerHTML = `
    <div class="rascunho" style="--cor:${t.cor}" data-lang="${lang}">
      <header class="topo-simples"><h1 tabindex="-1" data-letras>Rascunho</h1><p data-entra>Escreva o que quiser. Aqui ninguém corrige nada, e o que você digitar fica salvo.</p></header>
      <nav class="escolhas" aria-label="Linguagem do rascunho">${TRILHAS.map(x => `<a data-entra href="#rascunho/${x.lang}" style="--cor:${x.cor}" ${x.lang === lang ? 'aria-current="page"' : ''}>${x.nome}</a>`).join('')}</nav>
      <main><section data-entra>${moldeEditor(progresso.rascunhos[lang] ?? comecoDe(lang), 'Rascunho em ' + t.nome)}
          <div class="acoes"><button type="button" class="botao" id="rodar">Rodar</button><button type="button" class="discreto" id="parar" hidden>Parar</button><button type="button" class="discreto" id="limpar">Voltar ao começo</button></div>${ATALHOS}</section>
        <section data-entra><p class="rotulo">O que apareceu:</p>${visual ? '<iframe class="quadro alto" id="quadro" sandbox="allow-scripts" title="Sua página"></iframe>' : ''}<pre class="tela" id="saida" tabindex="0"${visual ? ' hidden' : ''}><span class="vazio">Aperte Rodar.</span></pre><div id="veredito" role="status"></div>
          <details id="ajudinha"><summary>Palavras de ${t.nome}</summary><dl class="cola">${Object.entries(DICIONARIO[lang]).map(([p, d]) => verbete(p, d, lang)).join('')}</dl></details></section></main>
    </div>`;
  const area = el('codigo'), saida = el('saida'), veredito = el('veredito');
  let viva = true, desligarQuadro = () => {};
  largarTela = () => { viva = false; desligarQuadro(); };
  const aula = { lang, livre: true, testes: [], html: lang === 'css' ? HTML_DO_CSS : '' };
  const guarda = () => { progresso.rascunhos[lang] = area.value; salvar(); };
  const falhou = erro => {
    const [titulo, ajuda] = explicarErro(erro, lang, area.value);
    veredito.className = 'faltou';
    veredito.innerHTML = `<h3>${texto(titulo)}</h3>${erro.linha ? `<p class="linha-do-erro">Olhe a linha ${erro.linha}.</p>` : ''}<p>${texto(ajuda)}</p>${erro.original ? `<p class="original">Mensagem original: <code lang="en">${escapar(erro.original)}</code></p>` : ''}`;
    editor.marcarLinha(erro.linha);
  };
  const editor = ligarEditor(area, lang, guarda, () => el('rodar').click());
  const rodar = async () => {
    if (el('rodar').getAttribute('aria-disabled') === 'true') return;
    editor.marcarLinha(null);
    veredito.className = ''; veredito.innerHTML = ''; saida.textContent = '';
    if (visual) {
      desligarQuadro();
      saida.hidden = true;
      desligarQuadro = mostrarPagina(el('quadro'), aula, area.value, x => { if (viva) { saida.hidden = false; saida.append(x); } }, falhou);
      return;
    }
    el('rodar').setAttribute('aria-disabled', 'true');
    saida.classList.add('esperando');
    veredito.className = 'rodando'; veredito.innerHTML = `<p>${CARREGA}${FALANDO(lang)}...</p>`;
    const r = await corrigir(aula, area.value, x => { if (viva && lang !== 'sql') saida.append(x); }, () => { if (viva) veredito.innerHTML = `<p>${CARREGA}Rodando...</p>`; });
    if (!viva) return;
    el('rodar').removeAttribute('aria-disabled');
    saida.classList.remove('esperando');
    veredito.className = ''; veredito.innerHTML = '';
    if (r.tabelas?.length) saida.innerHTML = r.tabelas.map(tabela).join('');
    if (!saida.textContent) saida.innerHTML = `<span class="vazio">Nada apareceu.${r.erro ? '' : ` Use ${COMO_MOSTRA[lang]} para mostrar algo.`}</span>`;
    r.erro ? (falhou(r.erro), som('falta')) : som('vira');
  };
  el('rodar').addEventListener('click', rodar);
  el('limpar').addEventListener('click', async () => {
    if (await perguntar(`<h2>Apagar este rascunho?</h2><p>O seu rascunho de ${t.nome} volta ao exemplo do começo.</p>`, [['sim', 'Apagar'], ['', 'Voltar']]) !== 'sim') return;
    delete progresso.rascunhos[lang]; salvar(); editor.trocar(comecoDe(lang));
  });
  if (visual) rodar();
}

/* ---------- Dicionário ---------- */
const simples = t => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
function telaDicionario() {
  document.title = 'Dicionário';
  app.innerHTML = `
    <header class="topo-simples"><h1 tabindex="-1" data-letras>Dicionário</h1><p data-entra>Esqueceu o que uma palavra faz? Procure aqui.</p>
      <label class="busca" data-entra><span class="so-leitor">Procurar uma palavra</span><input type="search" id="busca" placeholder="for, lista, repetir..." autocomplete="off" spellcheck="false"></label>
      <div class="escolhas" role="group" aria-label="Filtrar por linguagem" data-entra><button type="button" aria-pressed="true" data-filtro="">Todas</button>${TRILHAS.map(t => `<button type="button" aria-pressed="false" data-filtro="${t.lang}" style="--cor:${t.cor}">${t.nome}</button>`).join('')}</div></header>
    <main id="achados" class="achados" aria-live="polite"></main>`;
  let filtro = '';
  const mostrar = () => {
    const q = simples(el('busca').value.trim()), bate = (...c) => !q || c.some(x => simples(x).includes(q));
    const ideias = filtro ? [] : CONCEITOS.filter(([p, d]) => bate(p, d));
    const partes = TRILHAS.filter(t => !filtro || t.lang === filtro).map(t => [t, Object.entries(DICIONARIO[t.lang]).filter(([p, [d]]) => bate(p, d)).sort((a, b) => simples(b[0]).startsWith(q) - simples(a[0]).startsWith(q))]).filter(([, l]) => l.length);
    el('achados').innerHTML = (ideias.length ? `<section><h2>Ideias que valem para todas</h2><dl class="cola ideias">${ideias.map(([p, d]) => `<div data-entra><dt>${p}</dt><dd>${texto(d)}</dd></div>`).join('')}</dl></section>` : '') +
      partes.map(([t, l]) => `<section style="--cor:${t.cor}"><h2>${t.nome}</h2><dl class="cola">${l.map(([p, d]) => verbete(p, d, t.lang)).join('')}</dl></section>`).join('') || `<p class="nada-achado">Nada com "${escapar(el('busca').value)}". Tente uma palavra mais curta, ou o que ela faz, como "repete".</p>`;
    animarEntrada(el('achados'));
  };
  el('busca').addEventListener('input', () => { som('tecla'); mostrar(); });
  app.querySelectorAll('[data-filtro]').forEach(b => b.addEventListener('click', () => { filtro = b.dataset.filtro; app.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b)); mostrar(); }));
  mostrar();
}

/* ---------- Ajustes ---------- */
const escolha = (chave, nome, opcoes, extra = () => '') => `<fieldset class="ajuste" data-entra><legend>${nome}</legend><div class="opcoes">${opcoes.map(([v, t]) => `<label ${extra(v)}><input type="radio" name="${chave}" value="${v}" ${String(ajustes[chave]) === String(v) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
const chave = (c, nome, diz = '') => `<div class="ajuste linha" data-entra><span><label for="a-${c}">${nome}</label>${diz ? `<small>${diz}</small>` : ''}</span><button type="button" role="switch" id="a-${c}" data-chave="${c}" aria-checked="${!!ajustes[c]}" aria-label="${nome}"><i></i></button></div>`;
const regua = (c, nome, de, ate, passo, mostraValor) => `<div class="ajuste linha" data-entra><label for="a-${c}">${nome}</label><span class="regua"><input type="range" id="a-${c}" data-regua="${c}" min="${de}" max="${ate}" step="${passo}" value="${ajustes[c]}"><output>${mostraValor(ajustes[c])}</output></span></div>`;
const VALOR = { letra: v => v + ' px', zoom: v => v + '%', ritmo: v => String(v).replace('.', ',') + 'x', volume: v => +v ? v + '%' : 'sem som' };
const nomes = o => Object.entries(o).map(([k, v]) => [k, v[0]]);
let sobre = { versao: '', csharp: true };
function telaAjustes() {
  document.title = 'Ajustes';
  app.innerHTML = `
    <header class="topo-simples"><h1 tabindex="-1" data-letras>Ajustes</h1><p data-entra>Tudo muda na hora. Mexa sem medo: dá para voltar ao original no fim da página.</p></header>
    <main class="ajustes">
      <section id="s-atualizar"><h2 data-letras>Atualizações</h2>
        <p data-entra>Você está na versão <strong>${escapar(sobre.versao)}</strong>. <span id="estado-nova"></span></p>
        <div class="acoes" data-entra><button type="button" class="botao" id="procurar">Procurar atualizações</button></div>
        ${chave('autoProcurar', 'Procurar sozinho', 'O app olha de minuto em minuto se saiu uma versão nova. Nada é baixado sem você pedir.')}</section>
      <section><h2 data-letras>Aparência</h2>
        ${escolha('tema', 'Tema', nomes(TEMAS), v => `class="amostra-tema" style="--a:${TEMAS[v][1]};--b:${TEMAS[v][2]};--c:${TEMAS[v][3]}"`)}
        <fieldset class="ajuste" data-entra><legend>Cor de destaque</legend><div class="opcoes">${DESTAQUES.map(c => `<label class="amostra-cor" style="--a:${c}"><input type="radio" name="destaque" value="${c}" aria-label="Cor ${c}" ${ajustes.destaque === c ? 'checked' : ''}><span></span></label>`).join('')}<label class="cor-livre">Outra <input type="color" id="cor-livre" value="${ajustes.destaque}"></label></div></fieldset>
        ${escolha('titulo', 'Letra dos títulos', nomes(TITULOS), v => `style="font-family:${TITULOS[v][1].replace(/"/g, "'")}"`)}
        ${escolha('leitura', 'Letra dos textos', nomes(LEITURAS), v => `style="font-family:${LEITURAS[v][1].replace(/"/g, "'")}"`)}
        ${escolha('cantos', 'Cantos', [['reto', 'Retos'], ['suave', 'Suaves'], ['redondo', 'Redondos']])}
        ${regua('zoom', 'Tamanho de tudo', 80, 150, 5, VALOR.zoom)}</section>
      <section><h2 data-letras>Movimento</h2>
        ${escolha('movimento', 'Animações', [['tudo', 'Todas'], ['leve', 'Só as leves'], ['nada', 'Nenhuma']])}
        ${regua('ritmo', 'Velocidade das animações', .5, 2, .1, VALOR.ritmo)}
        ${escolha('passagem', 'Troca de página', [['cursor', 'Cursor gigante'], ['suave', 'Suave'], ['nenhuma', 'Sem efeito']])}
        ${escolha('fundo', 'Fundo', [['codigo', 'Linhas de código'], ['pontos', 'Pontos'], ['nada', 'Liso']])}
        ${chave('confete', 'Confete quando acertar')}${chave('faisca', 'Brilho ao digitar')}</section>
      <section><h2 data-letras>Som</h2>${regua('volume', 'Volume dos toques', 0, 100, 5, VALOR.volume)}</section>
      <section><h2 data-letras>Editor</h2>
        ${escolha('codigo', 'Letra do código', nomes(CODIGOS), v => `style="font-family:${CODIGOS[v][1].replace(/"/g, "'")}"`)}
        ${regua('letra', 'Tamanho do código', 12, 26, 1, VALOR.letra)}
        ${escolha('recuo', 'Espaços do Tab', [[0, 'Do jeito da linguagem'], [2, '2'], [4, '4']])}
        ${chave('modelo', 'Mostrar o quadro de onde chegar', 'O resultado esperado e um código parecido, com a explicação de cada linha. Desligue para tentar sem ajuda.')}${chave('fechar', 'Fechar parênteses e aspas sozinho')}<div data-entra>${bloco(OLA.js, 'js')}</div></section>
      <section><h2 data-letras>Vídeos</h2>
        ${chave('legendas', 'Mostrar legendas')}${escolha('velocidade', 'Velocidade', [[.75, '0,75x'], [1, 'Normal'], [1.25, '1,25x'], [1.5, '1,5x']])}
        <div class="acoes" data-entra><button type="button" class="discreto" id="apagar-videos">Apagar os vídeos baixados</button></div></section>
      <section><h2 data-letras>Seus dados</h2><p data-entra>Seu progresso fica só neste computador. Nada é enviado para a internet.</p>
        ${escolha('abrir', 'Ao abrir o app', [['inicio', 'Mostrar o início'], ['continuar', 'Voltar à última aula'], ['rascunho', 'Abrir o rascunho']])}
        <div class="acoes" data-entra><button type="button" class="discreto" id="exportar">Guardar em um arquivo</button><button type="button" class="discreto" id="importar">Trazer de um arquivo</button><button type="button" class="discreto" id="zerar">Apagar meu progresso</button></div></section>
      <section><h2 data-letras>Sobre</h2><p data-entra>Primeira Linha ${escapar(sobre.versao)}, feito por Gustav4k. Todos os direitos reservados. Os motores das linguagens e as letras são de outros autores. As licenças estão no arquivo LICENCAS-DE-TERCEIROS.</p>
        <div class="acoes" data-entra><button type="button" class="discreto" id="github">Ver no GitHub</button><button type="button" class="discreto" id="original">Voltar aos ajustes originais</button></div></section>
    </main>`;
  app.querySelectorAll('.ajustes input[type=radio]').forEach(i => i.addEventListener('change', () => { mudarAjuste(i.name, typeof PADRAO[i.name] === 'number' ? +i.value : i.value); if (i.name === 'fundo') pintarFundo.sujo = true; if (i.name === 'destaque') el('cor-livre').value = i.value; }));
  el('cor-livre').addEventListener('input', e => { app.querySelectorAll('[name=destaque]').forEach(i => { i.checked = false; }); mudarAjuste('destaque', e.target.value); });
  app.querySelectorAll('[data-chave]').forEach(b => b.addEventListener('click', () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); mudarAjuste(b.dataset.chave, v); }));
  app.querySelectorAll('[data-regua]').forEach(i => {
    const pinta = () => { i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); i.nextElementSibling.textContent = VALOR[i.dataset.regua](i.value); };
    pinta();
    // O zoom só vale ao soltar: mudar o tamanho de tudo durante o arrasto faria a régua fugir do mouse.
    i.addEventListener('input', () => { pinta(); if (i.dataset.regua !== 'zoom') mudarAjuste(i.dataset.regua, +i.value); if (i.dataset.regua === 'volume') som('tecla'); });
    i.addEventListener('change', () => mudarAjuste(i.dataset.regua, +i.value));
  });
  el('procurar').addEventListener('click', () => procurarNova(true));
  mostrarEstadoNova();
  el('github').addEventListener('click', () => ponte.github());
  el('apagar-videos').addEventListener('click', async () => { await ponte.apagarVideo(); baixados = await ponte.videos(); recado('Vídeos apagados deste computador.'); });
  el('exportar').addEventListener('click', async () => { if (await ponte.exportar(JSON.stringify({ progresso, ajustes }, null, 1))) recado('Progresso guardado.'); });
  el('importar').addEventListener('click', async () => {
    const bruto = await ponte.importar();
    if (bruto === null) return;
    let j;
    try { j = JSON.parse(bruto); if (!j.progresso?.aulas || typeof j.progresso.aulas !== 'object') throw 0; } catch { return recado('Este arquivo não é um progresso do Primeira Linha.', true); }
    if (await perguntar('<h2>Trocar o progresso?</h2><p>O progresso deste computador será substituído pelo do arquivo.</p>', [['sim', 'Trocar'], ['', 'Voltar']]) !== 'sim') return;
    progresso = lerProgresso(JSON.stringify(j.progresso)); salvar(); recado('Progresso trazido.');
  });
  el('zerar').addEventListener('click', async () => {
    if (await perguntar('<h2>Apagar todo o progresso?</h2><p>As aulas feitas, os códigos e os rascunhos serão apagados. Não dá para desfazer.</p>', [['', 'Não apagar'], ['sim', 'Apagar tudo']]) !== 'sim') return;
    progresso = { aulas: {}, ultima: null, rascunhos: {} }; salvar(); recado('Progresso apagado.');
  });
  el('original').addEventListener('click', () => { ajustes = { ...PADRAO }; mudarAjuste('tema', PADRAO.tema); const y = rolagem.scrollTop; telaAjustes(); animarEntrada(app); rolagem.scrollTop = y; recado('Ajustes originais de volta.'); });
}
