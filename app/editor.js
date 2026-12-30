// Cores do código, explicação das palavras e o editor.
const escapar = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const texto = t => escapar(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const paragrafos = lista => lista.map(p => `<p>${texto(p)}</p>`).join('');

const ASPAS = `"(?:\\\\.|[^"\\\\\\n])*"?|'(?:\\\\.|[^'\\\\\\n])*'?`;
const BARRAS = /\/\/.*|\/\*[\s\S]*?(?:\*\/|$)/, NUMERO = /\b\d+(?:\.\d+)?\b/, CHAMADA = /[\p{L}_$][\p{L}\w$]*(?=\s*\()/;
const familia = palavras => [BARRAS, ASPAS + '|`(?:\\\\.|[^`\\\\])*`?', NUMERO, new RegExp('#include\\b|\\b(?:' + palavras + ')\\b'), CHAMADA];
const REGRAS = {
  js: familia('let|const|var|if|else|for|of|in|while|do|function|return|true|false|null|undefined|new|break|continue'),
  ts: familia('let|const|var|if|else|for|of|in|while|function|return|true|false|null|undefined|new|type|interface|number|string|boolean|void|any'),
  java: familia('public|private|static|final|void|class|record|extends|new|return|if|else|for|while|int|double|boolean|char|String|import|this|super|true|false|null|var'),
  c: familia('int|double|float|char|void|const|return|if|else|for|while|struct|sizeof'),
  cpp: familia('int|double|float|char|void|bool|string|vector|map|const|return|if|else|for|while|class|struct|public|private|using|namespace|auto|true|false|new'),
  csharp: familia('using|class|public|private|static|void|int|double|string|bool|new|return|if|else|for|foreach|in|while|true|false|null|List|this'),
  go: familia('package|import|func|return|if|else|for|range|var|const|type|struct|go|chan|make|append|int|string|bool|float64|true|false|nil'),
  php: [/\/\/.*|#.*|\/\*[\s\S]*?(?:\*\/|$)/, ASPAS, NUMERO, /<\?php|\?>|\b(?:echo|if|else|elseif|for|foreach|as|while|function|return|true|false|null|new|class|array)\b/, /\$[\p{L}\w]+|[\p{L}_][\p{L}\w]*(?=\s*\()/],
  sql: [/--.*|\/\*[\s\S]*?(?:\*\/|$)/, ASPAS, NUMERO, /\b(?:select|from|where|order|group|by|limit|insert|into|values|update|set|delete|join|on|as|and|or|not|in|desc|asc|create|table|integer|text|primary|key|null|having|distinct|like)\b/, /\b(?:count|sum|avg|min|max)\b(?=\s*\()/],
  python: [/#.*/, 'f?(?:' + ASPAS + ')', NUMERO, /\b(?:if|elif|else|for|in|while|def|return|True|False|None|and|or|not|pass|break|continue|import|from|class)\b/, /[\p{L}_][\p{L}\w]*(?=\s*\()/],
  css: [/\/\*[\s\S]*?(?:\*\/|$)/, ASPAS, /\b\d[\w.%]*/, /@[\w-]+|[\w-]+(?=\s*:[^{}]*(?:[;}\n]|$))/, /[.#]?[\w-]+(?=[^{};]*\{)/],
  html: [/<!--[\s\S]*?(?:-->|$)/, /<\/?[a-z!][^>]*>?/],
};
for (const [lang, partes] of Object.entries(REGRAS)) REGRAS[lang] = new RegExp(partes.map(p => `(${p.source || p})`).join('|'), lang === 'sql' || lang === 'html' || lang === 'css' ? 'giu' : 'gu');
const NOMES_COR = ['comentario', 'texto', 'numero', 'palavra', 'nome'];

function colorir(codigo, lang) {
  let saida = '', ultimo = 0;
  for (const m of codigo.matchAll(REGRAS[lang])) {
    const qual = m.slice(1).findIndex(g => g !== undefined);
    saida += escapar(codigo.slice(ultimo, m.index));
    if (lang === 'html' && qual === 1) saida += m[0].split(/("[^"]*"?)/).map((p, i) => `<i class="cor-${i % 2 ? 'texto' : 'palavra'}">${escapar(p)}</i>`).join('');
    else saida += `<i class="cor-${NOMES_COR[qual]}">${escapar(m[0])}</i>`;
    ultimo = m.index + m[0].length;
  }
  return saida + escapar(codigo.slice(ultimo));
}

// Palavras do dicionário que aparecem em um código, na ordem em que aparecem.
function palavrasDe(codigo, lang) {
  const limpo = semComentarios(codigo, lang).replace(/"[^"\n]*"|'[^'\n]*'/g, t => lang === 'c' ? t : '""');
  const achadas = [];
  for (const [p, [diz, ex]] of Object.entries(DICIONARIO[lang])) {
    const fonte = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
    const m = new RegExp(lang === 'html' && !['class', 'id'].includes(p) ? `<${fonte}(?=[\\s>])` : (/^\w/.test(p) ? '(?<![\\w$-])' : '') + fonte + (/\w$/.test(p) ? '(?![\\w-])' : ''), lang === 'sql' ? 'i' : '').exec(limpo);
    if (m) achadas.push({ palavra: p, diz, ex, onde: m.index });
  }
  return achadas.sort((a, b) => a.onde - b.onde);
}
const bloco = (codigo, lang) => `<pre class="codigo" tabindex="0"><code>${colorir(codigo.replace(/\n$/, ''), lang)}</code></pre>`;

const moldeEditor = (codigo, rotulo) => `
  <div class="editor">
    <div class="numeros" aria-hidden="true"></div>
    <div class="rolagem"><div class="folha">
      <pre aria-hidden="true"></pre>
      <textarea id="codigo" aria-label="${escapar(rotulo)}" aria-describedby="atalhos" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off">\n${escapar(codigo)}</textarea>
      <span class="faisca" aria-hidden="true"></span>
    </div></div>
  </div>`;
const ATALHOS = '<p class="nota atalhos" id="atalhos"><kbd>Ctrl</kbd> + <kbd>Enter</kbd> roda. <kbd>Tab</kbd> coloca espaços. Para sair do editor pelo teclado, aperte <kbd>Esc</kbd> e depois <kbd>Tab</kbd>.</p>';

function ligarEditor(area, lang, aoMudar, aoRodar) {
  const caixa = area.closest('.editor'), fundo = caixa.querySelector('pre'), numeros = caixa.querySelector('.numeros'), faisca = caixa.querySelector('.faisca');
  const recuo = ajustes.recuo || (['python', 'c', 'cpp', 'go'].includes(lang) ? 4 : 2);
  let linhaErrada = null, sairComTab = false;
  const desenhar = () => {
    fundo.innerHTML = colorir(area.value, lang) + '\n';
    numeros.innerHTML = area.value.split('\n').map((_, i) => `<span${i + 1 === linhaErrada ? ' class="errada"' : ''}>${i + 1}</span>`).join('');
  };
  // Um brilho no lugar onde a letra acabou de entrar.
  const brilhar = () => {
    if (!ajustes.faisca || !comMovimento()) return;
    const antes = area.value.slice(0, area.selectionStart).split('\n'), medida = parseFloat(getComputedStyle(area).lineHeight);
    const larguraLetra = brilhar.w ??= (() => { const s = document.createElement('span'); s.textContent = '0'.repeat(20); s.style.cssText = 'position:absolute;visibility:hidden'; fundo.append(s); const w = s.getBoundingClientRect().width / 20; s.remove(); return w; })();
    faisca.style.translate = `${8 + antes.at(-1).replace(/\t/g, ' '.repeat(4)).length * larguraLetra}px ${16 + (antes.length - 1) * medida}px`;
    faisca.getAnimations().forEach(a => a.cancel());
    faisca.animate([{ opacity: .9, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(1.9)' }], { duration: 380, easing: 'ease-out' });
  };
  // execCommand mantém o Ctrl+Z funcionando; setRangeText é a saída se o navegador não tiver mais.
  const inserir = t => { if (!document.execCommand('insertText', false, t)) { area.setRangeText(t, area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input')); } };
  area.addEventListener('input', () => { linhaErrada = null; desenhar(); aoMudar(); brilhar(); som('tecla'); });
  area.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); aoRodar(); return; }
    if (e.key === 'Escape') { sairComTab = true; return; }
    const linha = area.value.slice(0, area.selectionStart).split('\n').pop();
    if (e.key === 'Tab' && !e.shiftKey && !sairComTab) {
      e.preventDefault();
      inserir(' '.repeat(recuo - linha.length % recuo));
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const abre = lang === 'python' ? /:\s*(#.*)?$/ : /[{([]\s*$/;
      inserir('\n' + linha.match(/^\s*/)[0] + (abre.test(linha) ? ' '.repeat(recuo) : ''));
    } else if (ajustes.fechar && '([{"'.includes(e.key) && area.selectionStart === area.selectionEnd && /^([\s)\]}]|$)/.test(area.value.slice(area.selectionEnd)) && !(e.key === '"' && /["\w]$/.test(linha))) {
      e.preventDefault();
      inserir(e.key + { '(': ')', '[': ']', '{': '}', '"': '"' }[e.key]);
      area.setSelectionRange(area.selectionStart - 1, area.selectionStart - 1);
    } else if (ajustes.fechar && ')]}"'.includes(e.key) && area.selectionStart === area.selectionEnd && area.value[area.selectionEnd] === e.key) {
      e.preventDefault();
      area.setSelectionRange(area.selectionStart + 1, area.selectionStart + 1);
    } else if (e.key === 'Backspace' && area.selectionStart === area.selectionEnd && linha && !linha.trim() && !linha.includes('\t') && linha.length % recuo === 0) {
      e.preventDefault();
      area.setSelectionRange(area.selectionStart - recuo, area.selectionEnd);
      if (!document.execCommand('delete')) inserir('');
    }
    if (e.key !== 'Shift') sairComTab = false;
  });
  desenhar();
  return { marcarLinha: n => { linhaErrada = n; desenhar(); }, trocar: v => { area.value = v; desenhar(); } };
}
