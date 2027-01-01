// Tela da aula.
function telaAula(aula) {
  const { lang, trilha } = aula;
  const visual = lang === 'html' || lang === 'css' || !!aula.html, adivinhar = aula.tipo === 'adivinhar';
  const proxima = trilha.aulas[aula.numero], anterior = trilha.aulas[aula.numero - 2];
  const exemploVisual = visual && !aula.exemplo.sai;
  const modelo = linhasDoModelo(aula);
  document.title = `${aula.titulo} · ${trilha.nome}`;

  app.innerHTML = `
    <div class="aula" data-lang="${lang}" style="--cor:${trilha.cor}">
      <header class="faixa">
        <a class="volta" href="#t/${lang}">Voltar à trilha</a>
        <p class="faixa-nome">${trilha.nome}</p>
        <nav aria-label="Aulas de ${trilha.nome}"><ol class="onda">${onda(trilha, aula.id)}</ol></nav>
        <i class="lido" aria-hidden="true"></i>
      </header>
      <main>
        <article class="leitura">
          <p class="numero" data-entra>Aula ${aula.numero} de ${trilha.aulas.length}${aula.prova ? ' · desafio' : ''}</p>
          <h1 tabindex="-1" data-letras>${escapar(aula.titulo)}</h1>
          ${aula.explica.map(p => `<p data-entra>${texto(p)}</p>`).join('')}
          <h2 data-entra>Exemplo</h2>
          <div data-entra class="exemplo">${bloco(aula.exemplo.codigo, lang)}<button type="button" class="reescrever" id="reescrever">Ver escrevendo</button></div>
          <p class="rotulo" data-entra>${visual ? 'Aparece assim:' : 'Aparece na tela:'}</p>
          ${exemploVisual ? '<iframe class="quadro" id="quadro-exemplo" data-entra sandbox="allow-scripts" title="Resultado do exemplo"></iframe>' : `<pre class="tela" tabindex="0" data-entra>${escapar(aula.exemplo.sai)}</pre>`}
          <div data-entra>${palavras(aula.exemplo.codigo, lang)}</div>
          <section class="linhas do-modelo" aria-labelledby="linha-por-linha" data-entra>
            <h2 id="linha-por-linha">${adivinhar ? 'O código da pergunta, linha por linha' : 'O código parecido, linha por linha'}</h2>
            <ol>${modelo.map((l, i) => l.diz ? `<li data-linha="${i}"${l.nova ? ' class="nova"' : ''}><span class="n" aria-hidden="true">${i + 1}</span><div><code>${colorir(l.texto.trim(), lang)}</code><p>${texto(l.diz)}</p></div></li>` : '').join('')}</ol>
            ${modelo.some(l => l.texto.trim() === '}') ? '<p class="nota">As linhas que só têm <code>}</code> fecham o que foi aberto com <code>{</code>. Cada uma que abre precisa da sua que fecha.</p>' : ''}
          </section>
        </article>
        <section class="pratica" aria-labelledby="sua-vez">
          <h2 id="sua-vez" data-entra>${TIPOS[aula.tipo]}</h2>
          <p class="tarefa" data-entra>${texto(aula.tarefa)}</p>
          ${aula.html && !adivinhar ? `<details class="html-da-aula" data-entra><summary>Ver o HTML desta página</summary>${bloco(aula.html, 'html')}</details>` : ''}
          ${aula.banco ? '<div id="banco" data-entra></div>' : ''}
          ${adivinhar ? '' : moldeModelo(aula, modelo, visual)}
          <div data-entra>${adivinhar ? moldePalpite(aula) : `${moldeEditor(ficha(aula.id).codigo ?? aula.inicio, 'Seu código em ' + trilha.nome)}
            <div class="acoes"><button type="button" class="botao" id="rodar">Rodar e conferir</button><button type="button" class="discreto" id="recomecar">Recomeçar</button></div>${ATALHOS}`}</div>
          <div id="veredito" role="status"></div>
          <div id="resultado" hidden>
            <p class="rotulo">${visual ? 'Sua página:' : 'O que apareceu:'}</p>
            ${visual ? '<div class="puxador"><iframe class="quadro" id="quadro" sandbox="allow-scripts" title="Resultado do seu código"></iframe></div>' : ''}
            <pre class="tela" id="saida" tabindex="0" ${visual ? 'hidden' : ''}></pre>
          </div>
          <div class="ajuda" data-entra>
            <ol id="dicas"></ol>
            <div class="acoes">
              <button type="button" class="discreto" id="dica"></button>
              ${adivinhar ? '' : '<button type="button" class="discreto" id="explicar" aria-expanded="false">Explicar meu código</button>'}
              <button type="button" class="discreto" id="ver-resposta" aria-expanded="false">Ver a resposta</button>
            </div>
            <div id="explicado" hidden></div>
            <div id="resposta" hidden></div>
          </div>
        </section>
      </main>
      <nav class="passos" aria-label="Aula anterior e próxima">
        ${anterior ? `<a href="#${anterior.id}"><small>Anterior</small>${escapar(anterior.titulo)}</a>` : `<a href="#t/${lang}"><small>Voltar</small>${trilha.nome}</a>`}
        ${proxima ? `<a href="#${proxima.id}"><small>Próxima</small>${escapar(proxima.titulo)}</a>` : '<a href="#"><small>Fim desta trilha</small>Escolher outra linguagem</a>'}
      </nav>
    </div>`;

  const veredito = el('veredito'), saida = el('saida');
  let viva = true, tentou = false, desligarQuadro = () => {}, pararEscrita = () => {};
  const desligarExemplo = exemploVisual ? mostrarPagina(el('quadro-exemplo'), { lang, html: aula.exemplo.html || aula.html || '', css: aula.css }, aula.exemplo.codigo) : () => {};
  const desligarAlvo = visual && !adivinhar ? mostrarPagina(el('quadro-alvo'), { ...aula, html: aula.html || '' }, aula.resposta) : () => {};
  largarTela = () => { viva = false; desligarQuadro(); desligarExemplo(); desligarAlvo(); pararEscrita(); };
  const atualizarOnda = () => { app.querySelector('.faixa .onda').innerHTML = onda(trilha, aula.id); };
  const dizer = (classe, html) => { veredito.className = ''; void veredito.offsetWidth; veredito.className = classe; veredito.innerHTML = html; veredito.scrollIntoView({ block: 'nearest', behavior: comMovimento() ? 'smooth' : 'auto' }); };

  const alvoExemplo = app.querySelector('.exemplo code'), codigoExemplo = aula.exemplo.codigo.replace(/\n$/, '');
  el('reescrever').addEventListener('click', () => {
    pararEscrita();
    alvoExemplo.parentElement.style.minHeight = alvoExemplo.parentElement.offsetHeight + 'px';
    pararEscrita = digitar(alvoExemplo, codigoExemplo, c => colorir(c, lang));
  });

  // Esconder o quadro vale para todas as aulas, para quem quiser tentar sem ajuda.
  const raiz = app.querySelector('.aula'), chaveModelo = el('modelo-chave'), mostrarModelo = () => {
    if (!chaveModelo) return;
    raiz.classList.toggle('sem-modelo', !ajustes.modelo);
    chaveModelo.setAttribute('aria-expanded', String(ajustes.modelo));
    chaveModelo.textContent = ajustes.modelo ? 'Esconder' : 'Mostrar';
  };
  mostrarModelo();
  chaveModelo?.addEventListener('click', () => { mudarAjuste('modelo', !ajustes.modelo); mostrarModelo(); });
  // Passar o mouse em uma linha acende a mesma linha do outro lado.
  raiz.addEventListener('pointerover', e => {
    const n = e.target.closest?.('[data-linha]')?.dataset.linha;
    raiz.querySelectorAll('[data-linha]').forEach(l => l.classList.toggle('acesa', l.dataset.linha === n));
  });

  if (aula.banco) {
    const nomes = [...aula.banco.matchAll(/CREATE TABLE (\w+)/g)].map(m => m[1]);
    MOTORES.sql.rodar({ lang, codigo: nomes.map(n => `SELECT * FROM ${n};`).join('\n'), limpo: '', banco: aula.banco, testes: [] }, () => {}, () => {})
      .then(r => { if (viva && r.tabelas) el('banco').innerHTML = r.tabelas.map((t, i) => tabela({ ...t, nome: nomes[i] })).join(''); });
  }

  function comemorar() {
    const f = ficha(aula.id), primeira = !f.passou;
    gravar(aula.id, f.vi ? { passou: true } : { passou: true, sozinho: true });
    atualizarOnda();
    app.querySelector('.faixa').classList.add('festa');
    const acabou = trilha.aulas.every(a => situacao(a.id) !== 'nada');
    dizer('passou', `
      <h3>${adivinhar ? 'Isso mesmo!' : 'Funcionou!'}</h3>
      ${situacao(aula.id) === 'sozinho' ? '' : '<p>Esta aula está marcada como "vi a resposta". Outro dia, clique em Recomeçar e tente sem olhar.</p>'}
      <div class="porque">${paragrafos(aula.porque)}</div>
      ${acabou && primeira ? `<p><strong>Você terminou a trilha de ${trilha.nome}!</strong></p>` : ''}
      <a class="botao" href="#${proxima ? proxima.id : ''}">${proxima ? 'Próxima: ' + escapar(proxima.titulo) : 'Escolher outra linguagem'}</a>`);
    som('acerto');
    festa(veredito, [trilha.cor, ajustes.destaque, '#ff7a59', '#62c6ff', '#5fd8a4']);
  }

  let marcarLinha = () => {};
  function mostrarErro(erro, codigo) {
    const [titulo, ajuda] = explicarErro(erro, lang, codigo);
    dizer('faltou', `<h3>${texto(titulo)}</h3>${erro.linha ? `<p class="linha-do-erro">Olhe a linha ${erro.linha}.</p>` : ''}<p>${texto(ajuda)}</p>
      ${erro.original ? `<p class="original">Mensagem original: <code lang="en">${escapar(erro.original)}</code></p>` : ''}`);
    marcarLinha(erro.linha);
    som('falta');
  }
  function imprimir(t) { if (viva) { saida.hidden = false; saida.append(t); } }

  // Compara linha por linha o que saiu com o que a aula pede.
  function comparar(saiu, pedido = aula.espera) {
    const quer = pedido.split('\n'), veio = saiu.map(l => l.trimEnd()), n = Math.min(12, Math.max(quer.length, veio.length));
    if (!veio.length) return '';
    return `<table class="comparar"><thead><tr><th>Era para sair</th><th>Saiu</th></tr></thead><tbody>${Array.from({ length: n }, (_, i) => `<tr class="${quer[i] === veio[i] ? 'igual' : 'outro'}" style="--i:${i}"><td>${quer[i] === undefined ? '<em>nada</em>' : escapar(quer[i])}</td><td>${veio[i] === undefined ? '<em>nada</em>' : escapar(veio[i]).replace(/^ +/, s => '·'.repeat(s.length))}</td></tr>`).join('')}</tbody></table>`;
  }

  if (adivinhar) {
    el('palpite').addEventListener('submit', e => {
      e.preventDefault();
      const bruto = String(new FormData(e.target).get('palpite') || '').trim();
      if (!bruto) return dizer('faltou', '<h3>Falta o seu palpite</h3><p>Pode chutar. Errar o palpite ajuda a lembrar depois.</p>');
      tentou = true;
      const igual = (a, b) => a.toLowerCase().replace(/\s+/g, ' ') === b.toLowerCase().replace(/\s+/g, ' ');
      if (igual(bruto, aula.resposta)) {
        comemorar();
        el('resultado').hidden = false; // depois do palpite certo, mostra o resultado de verdade
        if (visual) { desligarQuadro(); desligarQuadro = mostrarPagina(el('quadro'), { ...aula, html: aula.html || '' }, aula.codigo); } else saida.textContent = aula.resposta;
      } else {
        const dica = Object.entries(aula.erros).find(([k]) => igual(k, bruto));
        dizer('faltou', `<h3>Ainda não</h3><p>${texto(dica ? dica[1] : 'Leia o código linha por linha, como se você fosse o computador. Se travar, peça uma dica.')}</p>`);
        som('falta');
      }
    });
  } else {
    const area = el('codigo');
    const editor = ligarEditor(area, lang, () => gravar(aula.id, { codigo: area.value }), () => el('rodar').click());
    marcarLinha = editor.marcarLinha;
    el('rodar').addEventListener('click', async () => {
      const botao = el('rodar'), codigo = area.value;
      if (botao.getAttribute('aria-disabled') === 'true') return;
      botao.setAttribute('aria-disabled', 'true');
      tentou = true;
      marcarLinha(null);
      dizer('rodando', `<p>${CARREGA}${FALANDO(lang)}...</p>`);
      saida.textContent = '';
      el('resultado').hidden = false;
      if (visual) {
        desligarQuadro();
        saida.hidden = true;
        desligarQuadro = mostrarPagina(el('quadro'), aula, codigo, imprimir, erro => mostrarErro(erro, codigo));
      }
      const r = await corrigir(aula, codigo, visual || lang === 'sql' ? undefined : imprimir, () => { if (viva) veredito.innerHTML = `<p>${CARREGA}Rodando...</p>`; });
      if (!viva) return;
      botao.removeAttribute('aria-disabled');
      if (r.tabelas?.length) saida.innerHTML = r.tabelas.map(tabela).join('');
      if (!visual && !saida.textContent) saida.innerHTML = `<span class="vazio">Nada apareceu. ${r.erro ? '' : `Use ${COMO_MOSTRA[lang]} para mostrar algo.`}</span>`;
      if (r.erro) return mostrarErro(r.erro, codigo);
      if (r.testes.every(Boolean)) return comemorar();
      const { prova } = r, itens = prova ? [...aula.testes, [, prova.pedido, prova.falta]] : aula.testes;
      const tabelaSaida = prova ? (prova.quer ? comparar(prova.saiu, prova.quer) : '') : aula.espera && !r.testes.at(-1) ? comparar(r.saida) : '';
      dizer('faltou', `<h3>${r.testes.some(Boolean) ? 'Quase lá' : 'Ainda não'}</h3><ul class="checagem">${itens.map(([, pedido, falta], i) => `<li class="${r.testes[i] ? 'ok' : 'falta'}" style="--i:${i}"><span class="so-leitor">${r.testes[i] ? 'Feito' : 'Falta'}: </span>${texto(pedido)}${r.testes[i] ? '' : `<p>${texto(falta)}</p>`}</li>`).join('')}</ul>${tabelaSaida}`);
      som('falta');
    });
    el('recomecar').addEventListener('click', async () => {
      const f = ficha(aula.id);
      if (await perguntar(`<h2>Recomeçar esta aula?</h2><p>O que você escreveu aqui vai ser apagado.${f.vi || f.sozinho ? ' A aula também volta a ficar por fazer.' : ''}</p>`, [['sim', 'Recomeçar'], ['', 'Voltar']]) !== 'sim') return;
      gravar(aula.id, { codigo: undefined, vi: undefined, passou: undefined, sozinho: undefined });
      rota();
    });
    el('explicar').addEventListener('click', () => {
      const c = el('explicado'), abre = c.hidden;
      c.hidden = !abre;
      el('explicar').setAttribute('aria-expanded', String(abre));
      if (abre) c.innerHTML = palavras(area.value, lang, 'Clique em uma palavra do seu código') || '<p class="nota">Escreva alguma coisa no editor e abra de novo.</p>';
    });
  }

  let abertas = 0;
  const rotuloDica = () => {
    el('dica').textContent = abertas < aula.dicas.length ? `Quero uma dica (${abertas} de ${aula.dicas.length})` : 'As dicas acabaram';
    if (abertas === aula.dicas.length) el('dica').setAttribute('aria-disabled', 'true');
  };
  rotuloDica();
  el('dica').addEventListener('click', () => {
    if (abertas === aula.dicas.length) return;
    const li = document.createElement('li');
    li.tabIndex = -1;
    li.innerHTML = texto(aula.dicas[abertas++]);
    el('dicas').append(li);
    li.focus();
    rotuloDica();
    som('dica');
  });

  const caixaR = el('resposta'), verResposta = el('ver-resposta');
  const revelar = () => {
    if (!ficha(aula.id).sozinho) gravar(aula.id, { vi: true });
    atualizarOnda();
    caixaR.innerHTML = `<h3 tabindex="-1">${adivinhar ? 'Resposta' : 'Resposta comentada'}</h3>
      ${adivinhar ? `<p class="resposta-curta">${escapar(aula.resposta)}</p>` : bloco(aula.resposta, lang)}
      <h4>Por que é assim</h4>${paragrafos(aula.porque)}
      ${adivinhar ? '' : palavras(aula.resposta, lang, 'Palavras da resposta') + '<p class="nota">Existem outros jeitos certos. Para aprender, feche a resposta e escreva com as suas mãos, sem copiar.</p>'}`;
    caixaR.querySelector('h3').focus();
  };
  verResposta.addEventListener('click', () => {
    caixaR.hidden = !caixaR.hidden;
    verResposta.setAttribute('aria-expanded', String(!caixaR.hidden));
    verResposta.textContent = caixaR.hidden ? 'Ver a resposta' : 'Fechar a resposta';
    if (caixaR.hidden) return;
    if (ficha(aula.id).sozinho || ficha(aula.id).vi) return revelar();
    caixaR.innerHTML = `<h3 tabindex="-1">${tentou ? 'Quer mesmo ver agora?' : 'Que tal tentar uma vez antes?'}</h3>
      <p>${tentou ? 'Travar um pouco é a parte em que se aprende. ' : 'Mesmo uma tentativa errada ajuda a entender a resposta. '}A aula vai ficar marcada como "vi a resposta".</p>
      <div class="acoes"><button type="button" class="botao" id="tentar">Vou tentar mais</button><button type="button" class="discreto" id="revelar">Mostrar mesmo assim</button></div>`;
    el('revelar').addEventListener('click', revelar);
    el('tentar').addEventListener('click', () => { verResposta.click(); app.querySelector('#codigo, #palpite input').focus(); });
    caixaR.querySelector('h3').focus();
  });
}

// Mostra aonde chegar sem entregar a resposta: o resultado na tela e um código de mesmo formato sobre outro assunto.
function moldeModelo(aula, modelo, visual) {
  const marcadas = modelo.some(l => l.nova), todas = marcadas && modelo.every(l => l.nova || !l.texto), sai = aula.espera ?? RESULTADOS[aula.id];
  return `<section class="modelo" aria-labelledby="modelo-nome" data-entra>
    <header><h3 id="modelo-nome">Onde você precisa chegar</h3><button type="button" class="discreto" id="modelo-chave" aria-controls="modelo-codigo"></button></header>
    <div class="do-modelo" id="modelo-codigo">
      <p class="rotulo">${LIVRES.includes(aula.id) ? 'O resultado, por exemplo:' : 'O resultado do seu código:'}</p>
      ${visual ? '<iframe class="quadro" id="quadro-alvo" sandbox="allow-scripts" title="Resultado esperado"></iframe>' : `<pre class="tela" tabindex="0">${escapar(sai)}</pre>`}
      <p class="rotulo">Um código parecido com o que você vai ${aula.tipo === 'consertar' ? 'deixar pronto' : 'escrever'}:</p>
      <p>Ele faz outra coisa, com outros nomes e valores. Use o formato e troque pelo que a tarefa pede.${marcadas && !todas ? ' As linhas com a marca <i class="marca-nova" aria-hidden="true"></i> mostram o tipo de linha que falta no seu.' : ''}</p>
      <pre class="codigo" tabindex="0"><code>${modelo.map((l, i) => `<span class="linha${l.nova ? ' nova' : ''}" data-linha="${i}">${l.nova && !todas ? '<span class="so-leitor">Falta uma assim: </span>' : ''}${colorir(l.texto, aula.lang) || ' '}</span>`).join('')}</code></pre>
    </div>
  </section>`;
}

function moldePalpite(aula) {
  return `${bloco(aula.codigo, aula.lang)}
    <form id="palpite">
      ${aula.opcoes
        ? `<fieldset><legend>Seu palpite</legend>${aula.opcoes.map(o => `<label class="opcao"><input type="radio" name="palpite" value="${escapar(o)}">${escapar(o)}</label>`).join('')}</fieldset>`
        : '<label for="campo-palpite">Seu palpite</label><input id="campo-palpite" name="palpite" autocomplete="off" autocapitalize="off" spellcheck="false">'}
      <button class="botao">Conferir</button>
    </form>`;
}
