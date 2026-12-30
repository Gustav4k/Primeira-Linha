// Roda o código da pessoa longe da página e devolve o que apareceu, o erro e quais testes passaram.
// Resultado: { saida: [linhas], erro: null | {tipo, original, linha}, testes: [true, false, ...] }

const PYODIDE = 'app://primeira/motores/pyodide/';
const LIMITE_JS = 2000;
const LIMITE_PYTHON = 5000;
const LIMITE_PAGINA = 5000;

function semComentarios(codigo, lang) {
  if (lang === 'html') return codigo.replace(/<!--[\s\S]*?-->/g, '');
  if (lang === 'css') return codigo.replace(/\/\*[\s\S]*?\*\//g, '');
  const texto = '("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`)';
  const comentario = lang === 'python' ? '#.*' : lang === 'sql' ? '--.*|\\/\\*[\\s\\S]*?\\*\\/' : lang === 'php' ? '#.*|\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/' : '\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/';
  return codigo.replace(new RegExp(texto + '|' + comentario, 'g'), (_, t) => t || '');
}

/* ---------- JavaScript no console: um Worker novo a cada vez ---------- */

// Vai como texto para dentro do Worker e da página de teste.
function mostra(v, dentro) {
  if (typeof v === 'string') return dentro ? JSON.stringify(v) : v;
  if (typeof v === 'function') return '[função ' + (v.name || 'sem nome') + ']';
  if (v instanceof Error) return String(v);
  if (dentro > 4) return '...';
  const nivel = (dentro || 0) + 1;
  if (Array.isArray(v)) return '[' + v.map(x => mostra(x, nivel)).join(', ') + ']';
  if (v && typeof v === 'object') return '{ ' + Object.entries(v).map(([k, x]) => k + ': ' + mostra(x, nivel)).join(', ') + ' }';
  return String(v);
}

function preludioWorker(mostra) {
  let saida = [], enviadas = 0, conferindo = false;
  const manda = self.postMessage.bind(self);
  const Fn = Function;
  const imprime = (...partes) => {
    const linha = partes.map(p => mostra(p)).join(' ');
    if (saida.length < 5000) saida.push(linha);
    if (!conferindo && enviadas++ < 300) manda({ linha });
  };
  for (const nome of ['log', 'info', 'warn', 'error']) console[nome] = imprime;
  const roda = codigo => {
    const antes = saida;
    saida = [];
    try { new Fn(codigo)(); return saida; } finally { saida = antes; }
  };
  self.onmessage = e => {
    conferindo = true;
    const { testes, codigo } = e.data, original = saida;
    manda({
      saida: original,
      testes: testes.map(t => {
        try { return !!new Fn('saida', 'codigo', 'roda', 'return (' + t + ')')(original, codigo, roda); } catch { return false; }
      }),
    });
  };
  manda({ comecou: true });
}

// limpo: no TypeScript, os testes olham o código que a pessoa escreveu, não o JavaScript gerado.
function rodarJS(aula, codigo, aoImprimir, limpo = semComentarios(codigo, 'js')) {
  return new Promise(resolve => {
    // O código é o próprio arquivo do Worker: assim o navegador informa a linha certa até em erro de escrita.
    const antes = '(' + preludioWorker + ')(' + mostra + ');\n';
    const pulo = antes.split('\n').length - 1;
    const url = URL.createObjectURL(new Blob([antes + codigo], { type: 'text/javascript' }));
    const worker = new Worker(url);
    const linhas = [];
    let relogio;
    const fim = r => {
      clearTimeout(relogio);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ saida: linhas, erro: null, testes: aula.testes.map(() => false), ...r });
    };
    const estourou = () => fim({ erro: { tipo: 'tempo', original: '', linha: null } });
    relogio = setTimeout(estourou, 15000); // só para o caso de o Worker nem abrir
    worker.onerror = e => {
      e.preventDefault();
      const original = (e.message || 'Erro').replace(/^Uncaught /, '');
      fim({ erro: { tipo: 'codigo', original, linha: e.lineno > pulo ? e.lineno - pulo : null } });
    };
    worker.onmessage = ({ data }) => {
      if (data.comecou) { clearTimeout(relogio); relogio = setTimeout(estourou, LIMITE_JS); }
      else if ('linha' in data) { linhas.push(data.linha); aoImprimir(data.linha + '\n'); }
      else fim({ saida: data.saida, testes: data.testes });
    };
    worker.postMessage({ testes: aula.testes.map(t => t[0]), codigo: limpo });
  });
}

/* ---------- HTML, CSS e JavaScript com botões: uma página isolada ---------- */

// Coloca um freio em cada while e for, para um laço infinito não travar a página.
function protege(codigo) {
  const pula = i => { // devolve onde termina o texto ou comentário que começa em i (ou i, se não há nenhum)
    const c = codigo[i];
    if (c === '/' && codigo[i + 1] === '/') { const f = codigo.indexOf('\n', i); return f < 0 ? codigo.length : f; }
    if (c === '/' && codigo[i + 1] === '*') { const f = codigo.indexOf('*/', i + 2); return f < 0 ? codigo.length : f + 2; }
    if (c === '"' || c === "'" || c === '`') {
      let f = i + 1;
      while (f < codigo.length && codigo[f] !== c && !(c !== '`' && codigo[f] === '\n')) f += codigo[f] === '\\' ? 2 : 1;
      return f + 1;
    }
    return i;
  };
  const encaixes = [];
  for (let i = 0; i < codigo.length;) {
    const depois = pula(i);
    if (depois > i) { i = depois; continue; }
    const m = /^(while|for)\s*\(/.exec(codigo.slice(i, i + 40));
    if (!m || /[\w$.]/.test(codigo[i - 1] || '')) { i++; continue; }
    i += m[0].length;
    if (m[1] === 'while') { encaixes.push([i, '__freio(),']); continue; }
    for (let j = i, fundo = 1; j < codigo.length && fundo;) {
      const k = pula(j);
      if (k > j) { j = k; continue; }
      const c = codigo[j++];
      if ('([{'.includes(c)) fundo++;
      if (')]}'.includes(c)) fundo--;
      if (c === ';' && fundo === 1) {
        encaixes.push([j, /^\s*;/.test(codigo.slice(j)) ? '__freio()' : '__freio(),']);
        break;
      }
    }
  }
  // shortcut: laço dentro de ${} em texto com crase e recursão sem fim não ganham freio; trocar por um parser se aparecer nas aulas.
  let pronto = '', ultimo = 0;
  for (const [pos, texto] of encaixes) { pronto += codigo.slice(ultimo, pos) + texto; ultimo = pos; }
  return pronto + codigo.slice(ultimo);
}

function preludioPagina(mostra, cfg) {
  const manda = dados => parent.postMessage({ ...dados, senha: cfg.senha }, '*');
  const saida = [];
  let erro = null;
  let voltas = 0, inicio = 0;
  window.__freio = () => {
    if (!voltas++) { inicio = Date.now(); setTimeout(() => { voltas = 0; }); }
    if (Date.now() - inicio > 1000) throw new Error('__tempo__');
    return true;
  };
  for (const nome of ['log', 'info', 'warn', 'error']) {
    console[nome] = (...p) => {
      const linha = p.map(x => mostra(x)).join(' ');
      if (saida.length < 300) { saida.push(linha); if (!cfg.testes) manda({ linha }); }
    };
  }
  window.addEventListener('error', e => {
    if (!e.message) return;
    e.preventDefault();
    const original = e.message.replace(/^Uncaught /, '').replace(/Failed to execute 'append' on 'Element': /, '');
    const novo = original.includes('__tempo__') ? { tipo: 'tempo', original: '', linha: null } : { tipo: 'codigo', original, linha: e.lineno || null };
    erro = erro || novo;
    if (!cfg.testes) manda({ erro: novo });
  });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a');
    if (a) e.preventDefault(); // a página de teste não sai do lugar
  });
  document.addEventListener('submit', e => e.preventDefault());
  if (cfg.css) {
    const estilo = document.createElement('style');
    estilo.textContent = cfg.css;
    document.head.append(estilo);
  }
  document.addEventListener('DOMContentLoaded', async () => {
    if (cfg.js) {
      const script = document.createElement('script');
      script.nonce = cfg.senha;
      script.textContent = cfg.js;
      document.body.append(script);
      script.remove();
    }
    if (!cfg.testes) return;
    // Espera o quadro ganhar a largura final; antes disso, um @media de celular valeria por engano.
    for (let i = 0; i < 200 && innerWidth !== 900; i++) await new Promise(r => setTimeout(r, 10));
    const $ = s => document.querySelector(s);
    const ajudas = {
      $, saida, codigo: cfg.codigo,
      $$: s => [...document.querySelectorAll(s)],
      css: (s, p) => getComputedStyle($(s))[p],
      texto: s => $(s).textContent.trim(),
      clica: s => $(s).click(),
      escreve: (s, v) => { $(s).value = v; $(s).dispatchEvent(new Event('input', { bubbles: true })); },
    };
    const testes = cfg.testes.map(t => {
      try { return !!new Function(...Object.keys(ajudas), 'return (' + t + ')')(...Object.values(ajudas)); } catch { return false; }
    });
    manda({ fim: { saida, erro, testes } });
  });
}

const CAPA = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="#17151f"/><g stroke="#ffc21a" stroke-width="7" stroke-linecap="round"><path d="M20 72v16M36 58v44M52 34v92M68 62v36M84 22v116M100 50v60M116 40v80M132 64v32M146 74v12"/></g></svg>');

function montarPagina(aula, codigo, senha, testes) {
  const { lang } = aula;
  const cfg = {
    senha, testes, codigo: semComentarios(codigo, lang),
    css: lang === 'css' ? codigo : aula.css,
    js: lang === 'js' ? protege(codigo) : '',
  };
  let corpo = (lang === 'html' ? codigo : aula.html).replace(/(["'])capa\.svg\1/g, `$1${CAPA}$1`);
  // No rascunho, os scripts da própria pessoa rodam, com a mesma proteção contra laço infinito.
  if (aula.livre) corpo = corpo.replace(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi, (_, atributos, js) => `<script nonce="${senha}"${atributos || ''}>${protege(js)}<` + '/script>');
  return `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="script-src 'nonce-${senha}' 'unsafe-eval'">` +
    `<style>body{font:18px/1.5 system-ui,sans-serif;margin:16px;color:#000;background:#fff}button,input{font:inherit}</style>` +
    `<script nonce="${senha}">(${preludioPagina})(${mostra},${JSON.stringify(cfg).replace(/</g, '\\u003c')})</script>` + corpo;
}

// O quadro é uma página à parte (app://quadro), sem acesso ao app nem à internet; o conteúdo chega por mensagem.
function carregar(quadro, senha, html) {
  quadro.onload = () => { quadro.onload = null; quadro.contentWindow.postMessage(html, '*'); };
  quadro.src = 'app://quadro/?' + senha;
}

function novaSenha() { return 's' + crypto.getRandomValues(new Uint32Array(2)).join(''); }

// Quadro que a pessoa vê. Devolve uma função que o desliga.
function mostrarPagina(quadro, aula, codigo, aoImprimir = () => {}, aoErrar = () => {}) {
  const senha = novaSenha();
  const ouvir = ({ source, data }) => {
    if (source !== quadro.contentWindow || !data || data.senha !== senha) return;
    if ('linha' in data) aoImprimir(data.linha + '\n');
    if (data.erro) aoErrar(data.erro);
  };
  addEventListener('message', ouvir);
  carregar(quadro, senha, montarPagina(aula, codigo, senha));
  return () => removeEventListener('message', ouvir);
}

function rodarPagina(aula, codigo) {
  return new Promise(resolve => {
    const senha = novaSenha();
    const quadro = document.createElement('iframe');
    quadro.sandbox = 'allow-scripts';
    quadro.className = 'quadro-de-teste';
    quadro.tabIndex = -1;
    quadro.setAttribute('aria-hidden', 'true');
    const fim = r => {
      clearTimeout(relogio);
      removeEventListener('message', ouvir);
      quadro.remove();
      resolve(r);
    };
    const ouvir = ({ source, data }) => {
      if (source === quadro.contentWindow && data && data.senha === senha && data.fim) fim(data.fim);
    };
    const relogio = setTimeout(() => fim({ saida: [], erro: { tipo: 'tempo', original: '', linha: null }, testes: aula.testes.map(() => false) }), LIMITE_PAGINA);
    addEventListener('message', ouvir);
    carregar(quadro, senha, montarPagina(aula, codigo, senha, aula.testes.map(t => t[0])));
    document.body.append(quadro);
  });
}

/* ---------- Python: Pyodide em um Worker que fica aberto entre as aulas ---------- */

const PREPARO_PYTHON = String.raw`
import sys, json, builtins

class _Saida:
    def __init__(self, avisa=None):
        self.partes, self.tamanho, self.avisos, self.avisa = [], 0, 0, avisa
    def write(self, texto):
        self.tamanho += len(texto)
        if self.tamanho < 200000:
            self.partes.append(texto)
        if self.avisa and self.avisos < 600:
            self.avisos += 1
            self.avisa(texto)
        return len(texto)
    def flush(self):
        pass
    def linhas(self):
        return "".join(self.partes).splitlines()

def _sem_input(*_):
    raise RuntimeError("input() nao funciona aqui")
builtins.input = _sem_input

def _executa(codigo, avisa=None):
    saida, antes = _Saida(avisa), sys.stdout
    sys.stdout = saida
    espaco = {"__name__": "__main__"}
    try:
        exec(compile(codigo, "aula.py", "exec"), espaco)
    finally:
        sys.stdout = antes
    return saida.linhas(), espaco

def _aula(dados, avisa):
    dados = json.loads(dados)
    try:
        saida, espaco = _executa(dados["codigo"], avisa)
    except BaseException as e:
        linha = getattr(e, "lineno", None) if isinstance(e, SyntaxError) else None
        rastro = e.__traceback__
        while rastro and not isinstance(e, SyntaxError):
            if rastro.tb_frame.f_code.co_filename == "aula.py":
                linha = rastro.tb_lineno
            rastro = rastro.tb_next
        texto = e.msg if isinstance(e, SyntaxError) else str(e)
        return json.dumps({"erro": {"tipo": "codigo", "original": type(e).__name__ + ": " + texto, "linha": linha}})
    ajudas = {"saida": saida, "codigo": dados["limpo"], "roda": lambda c: _executa(c)[0]}
    testes, antes = [], sys.stdout
    for t in dados["testes"]:
        sys.stdout = _Saida()
        try:
            testes.append(bool(eval(t, {**espaco, **ajudas})))
        except BaseException:
            testes.append(False)
        finally:
            sys.stdout = antes
    return json.dumps({"saida": saida, "testes": testes})
`;

let python = null; // promessa do Worker pronto

function ligarPython() {
  python ??= new Promise((resolve, reject) => {
    const fonte = `
      const base = ${JSON.stringify(PYODIDE)};
      (async () => {
        importScripts(base + 'pyodide.js');
        const py = await loadPyodide({ indexURL: base });
        py.runPython(${JSON.stringify(PREPARO_PYTHON)});
        const aula = py.globals.get('_aula');
        const avisa = t => postMessage({ parte: t });
        onmessage = e => postMessage({ fim: aula(e.data, avisa) });
        postMessage({ pronto: true });
      })().catch(e => postMessage({ falhou: String(e) }));`;
    const url = URL.createObjectURL(new Blob([fonte], { type: 'text/javascript' }));
    const worker = new Worker(url);
    const falhar = () => { clearTimeout(relogio); worker.terminate(); python = null; reject(new Error('internet')); };
    const relogio = setTimeout(falhar, 120000);
    worker.onerror = e => { e.preventDefault(); falhar(); };
    worker.onmessage = ({ data }) => {
      URL.revokeObjectURL(url);
      if (!data.pronto) return falhar();
      clearTimeout(relogio);
      resolve(worker);
    };
  });
  return python;
}

async function rodarPython(aula, codigo, aoImprimir, aoComecar) {
  const nada = { saida: [], erro: null, testes: aula.testes.map(() => false) };
  let worker;
  try { worker = await ligarPython(); } catch { return { ...nada, erro: { tipo: 'internet', original: '', linha: null } }; }
  aoComecar();
  return new Promise(resolve => {
    const desligar = tipo => {
      clearTimeout(relogio);
      worker.terminate();
      python = null; // na próxima vez liga de novo, agora com os arquivos já guardados pelo navegador
      resolve({ ...nada, erro: { tipo, original: '', linha: null } });
    };
    const relogio = setTimeout(() => desligar('tempo'), LIMITE_PYTHON);
    worker.onerror = e => { e.preventDefault(); desligar('quebrou'); };
    worker.onmessage = ({ data }) => {
      if (data.parte !== undefined) return aoImprimir(data.parte);
      clearTimeout(relogio);
      resolve({ ...nada, ...JSON.parse(data.fim) });
    };
    worker.postMessage(JSON.stringify({ codigo, limpo: semComentarios(codigo, 'python'), testes: aula.testes.map(t => t[0]) }));
  });
}

async function corrigir(aula, codigo, aoImprimir, aoComecar) {
  const r = await rodarAula(aula, codigo, aoImprimir, aoComecar);
  if (r.erro || !r.testes.every(Boolean)) return r;
  for (const p of PROVAS[aula.id] || []) {
    const prova = await segundaProva(aula, codigo, p);
    if (prova) return { ...r, testes: [...r.testes, false], prova };
  }
  return r;
}

function rodarAula(aula, codigo, aoImprimir = () => {}, aoComecar = () => {}) {
  if (aula.lang === 'python') return rodarPython(aula, codigo, aoImprimir, aoComecar);
  if (MOTORES[aula.lang]) return rodarMotor(aula, codigo, aoImprimir, aoComecar);
  if (aula.lang === 'js' && !aula.html) return rodarJS(aula, codigo, aoImprimir);
  return rodarPagina(aula, codigo);
}

/* ---------- Mensagens de erro em português ---------- */

const ASPAS_TORTAS = 'Seu código tem aspas curvas (“ ”), comuns em celular e em texto copiado. Troque por aspas retas: ".';

const ERROS = {
  js: [
    [/^ReferenceError: (alert|prompt|confirm|document|window) is not defined/, m => [`\`${m[1]}\` não funciona nesta aula`, 'Aqui o código roda sem uma página em volta. Para mostrar algo, use `console.log(...)`.']],
    [/^ReferenceError: (\S+) is not defined/, m => [`O nome \`${m[1]}\` não existe`, `O JavaScript procurou \`${m[1]}\` e não achou. Confira se você criou essa variável com \`let\`, se escreveu igual nos dois lugares (maiúscula conta) e, se era para ser um texto, se faltaram as aspas.`]],
    [/^ReferenceError: Cannot access '(.+)' before init|^ReferenceError: can't access lexical declaration '(.+)' before/, m => [`\`${m[1] || m[2]}\` foi usado antes de ser criado`, 'O código roda de cima para baixo. Coloque a linha do `let` antes da linha que usa o nome.']],
    [/^TypeError: (Assignment to constant variable|invalid assignment to const)/, () => ['Você tentou mudar um valor criado com const', '`const` cria um nome que não troca de valor. Se ele precisa mudar, crie com `let`.']],
    [/^TypeError: (.+) is not a function/, m => [`\`${m[1]}\` não é uma função`, 'Só dá para usar `( )` depois do nome de uma função. Confira se o nome está escrito certo.']],
    [/^TypeError: (Cannot (read|set) properties of (undefined|null)|.+ is (undefined|null))/, m => ['Você tentou usar algo que está vazio', `Antes do ponto não havia nada (${/null/.test(m[0]) ? 'null' : 'undefined'}). Se você usou \`querySelector\`, confira se o nome dentro dele é igual ao do HTML. Se usou uma lista, confira se aquela posição existe.`]],
    [/^SyntaxError: (Identifier '(.+)' has already|redeclaration of \w+ (.+))/, m => [`\`${m[2] || m[3]}\` já foi criado antes`, 'Use `let` só na primeira vez. Depois, para trocar o valor, escreva apenas o nome, o sinal `=` e o novo valor.']],
    [/^SyntaxError: missing \) /, () => ['Falta fechar um parêntese, ou falta um +', 'Confira se todo `(` tem o seu `)`. Entre um texto e uma variável também precisa haver um `+`.']],
    [/^SyntaxError: (Unexpected end of input|missing \} )/, () => ['O código acabou antes da hora', 'Algum `{` ou `(` foi aberto e nunca fechado. Conte: cada um que abre precisa do seu par.']],
    [/^SyntaxError: (Invalid or unexpected token|.*string literal|illegal character)/, () => ['Tem um símbolo fora do lugar', 'Quase sempre é uma aspa que abriu e não fechou. Todo texto começa e termina com aspas, na mesma linha.']],
    [/^SyntaxError: (Unterminated template|.*template)/, () => ['Falta fechar uma crase', 'O texto que começa com crase precisa terminar com outra crase.']],
    [/^SyntaxError: (Missing initializer in const|missing = in const)/, () => ['Um const foi criado sem valor', 'Todo `const` precisa receber um valor na hora: `const nome = "Lia"`.']],
    [/^SyntaxError: (Invalid left-hand side|invalid assignment left)/, () => ['O sinal = está no lugar errado', 'Um `=` guarda um valor e precisa de um nome à esquerda. Para comparar, use `===`.']],
    [/^SyntaxError: Unexpected token '(.+)'/, m => [`Eu não esperava encontrar \`${m[1]}\` aqui`, 'Olhe também o que vem logo antes. Pode faltar um valor, um `+`, uma vírgula ou um parêntese, ou haver um fechamento sobrando.']],
    [/^SyntaxError: (Unexpected (identifier|string|number|strict)|unexpected token)/, () => ['Faltou algo entre duas partes do código', 'Duas coisas ficaram coladas sem ligação. Pode ser um `+` entre texto e variável, uma vírgula, ou uma palavra escrita errado, como `lett` no lugar de `let`.']],
    [/^RangeError: Maximum call|^InternalError: too much/, () => ['Uma função chamou a si mesma sem parar', 'Procure dentro da função uma linha que chama a própria função e veja quando ela deveria parar.']],
  ],
  python: [
    [/^NameError: name '(.+?)' is not defined/, m => [`O nome \`${m[1]}\` não existe`, `O Python procurou \`${m[1]}\` e não achou. Confira se você criou essa variável antes, se escreveu igual nos dois lugares (maiúscula conta) e, se era para ser um texto, se faltaram as aspas.`]],
    [/^UnboundLocalError/, () => ['A variável foi usada antes de receber um valor', 'Dentro da função, dê um valor à variável antes de usá-la.']],
    [/^IndentationError: expected an indented block/, () => ['Faltou o espaço no começo da linha', 'Depois de uma linha que termina com `:`, a próxima precisa começar com 4 espaços. É assim que o Python sabe o que está dentro.']],
    [/^(IndentationError|TabError)/, () => ['Os espaços no começo da linha não batem', 'Linhas do mesmo bloco precisam começar com a mesma quantidade de espaços. Use sempre 4.']],
    [/^SyntaxError: '(.)' was never closed/, m => [`Um \`${m[1]}\` abriu e não fechou`, 'Coloque o par que falta no fim daquele trecho.']],
    [/^SyntaxError: (unterminated|EOL while)/, () => ['Falta fechar as aspas', 'Todo texto começa e termina com aspas, na mesma linha.']],
    [/^SyntaxError: expected ':'/, () => ['Faltam os dois-pontos', 'Linhas com `if`, `else`, `for`, `while` e `def` terminam com `:`.']],
    [/^SyntaxError: Missing parentheses in call/, () => ['Faltaram os parênteses', 'Escreva `print("oi")`, com parênteses em volta do que vai aparecer.']],
    [/^SyntaxError: (invalid syntax\. Maybe you meant '=='|cannot assign)/, () => ['O sinal = está no lugar errado', 'Um `=` guarda um valor e precisa de um nome à esquerda. Para comparar, use `==`.']],
    [/^SyntaxError: invalid character/, () => ['Tem um símbolo que o Python não conhece', ASPAS_TORTAS]],
    [/^SyntaxError/, () => ['O Python não entendeu esta linha', 'Procure um parêntese, uma aspa, uma vírgula ou um `:` faltando. Olhe também a linha de cima.']],
    [/^TypeError: (can only concatenate str|unsupported operand|must be str)/, () => ['Texto e número não se juntam com +', 'O Python não mistura os dois. Transforme o número em texto com `str(numero)`, ou use um f-string: `f"Faltam {dias} dias"`.']],
    [/^TypeError: (\S+) missing/, m => [`Faltou um valor ao chamar \`${m[1]}\``, 'A função espera mais valores entre os parênteses do que recebeu.']],
    [/^TypeError: (\S+) takes/, m => [`Sobrou um valor ao chamar \`${m[1]}\``, 'A função recebeu mais valores entre os parênteses do que esperava.']],
    [/^TypeError: .* is not (callable|subscriptable|iterable)/, () => ['Esse valor não pode ser usado desse jeito', 'Confira o que existe na variável. `( )` é para funções, `[ ]` é para listas e dicionários, e `for` precisa de uma lista ou de um `range`.']],
    [/^ValueError: invalid literal for int/, () => ['Esse texto não vira número', '`int("20")` funciona, `int("vinte")` não. O texto precisa ter só algarismos.']],
    [/^IndexError/, () => ['Essa posição não existe na lista', 'A contagem começa em 0. Em uma lista com 3 itens, as posições são 0, 1 e 2.']],
    [/^KeyError: (.+)/, m => [`A chave ${m[1]} não existe no dicionário`, 'Confira se ela foi criada e se está escrita igual, com as mesmas maiúsculas.']],
    [/^ZeroDivisionError/, () => ['Não dá para dividir por zero', 'Confira o valor que está depois da barra. Uma lista vazia tem tamanho zero.']],
    [/^AttributeError: .* has no attribute '(.+?)'/, m => [`Esse valor não tem \`${m[1]}\``, 'Confira a escrita depois do ponto e se o valor é mesmo do tipo que você imagina. Listas usam `append`, por exemplo.']],
    [/^RuntimeError: input/, () => ['`input()` não funciona aqui', 'Nesta página não há onde digitar a resposta. Guarde o valor direto em uma variável.']],
    [/^RecursionError/, () => ['Uma função chamou a si mesma sem parar', 'Procure dentro da função uma linha que chama a própria função e veja quando ela deveria parar.']],
    [/^ModuleNotFoundError/, () => ['Esse módulo não existe aqui', 'As aulas não precisam de `import`. Se você quis usar um, confira o nome.']],
  ],
};

function explicarErro(erro, lang, codigo) {
  if (erro.tipo === 'tempo') return ['Seu código não parava, então eu parei por você', 'Isso se chama laço infinito: a condição nunca fica falsa. Confira se alguma coisa muda a cada volta. Nada estragou, pode tentar de novo.'];
  if (erro.tipo === 'internet' || erro.tipo === 'quebrou') return ['O motor da linguagem fechou sozinho', 'Rode de novo, que ele será ligado outra vez. Se continuar, feche e abra o app.'];
  if (erro.tipo === 'semCsharp') return ['Este computador não tem o compilador de C#', 'Ele vem com o .NET Framework 4, que faz parte do Windows. Ative em "Ativar ou desativar recursos do Windows".'];
  if (/[“”‘’]/.test(codigo.replace(/"[^"\n]*"|'[^'\n]*'|`[^`]*`/g, ''))) return ['Aspas do tipo errado', ASPAS_TORTAS];
  for (const [regra, texto] of ERROS[lang] || ERROS_NOVOS[lang] || []) {
    const m = regra.exec(erro.original);
    if (m) return texto(m);
  }
  return ['O código parou com um erro', 'Leia a mensagem original abaixo e olhe com calma a linha indicada.'];
}
