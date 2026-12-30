// TypeScript: confere os tipos com o compilador oficial e devolve o JavaScript pronto para rodar.
importScripts('typescript/typescript.js');
const OPCOES = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, strict: true, lib: ['lib.es2022.d.ts'], types: [], noEmitOnError: false };
const CONSOLE = 'declare var console: { log(...x: any[]): void; error(...x: any[]): void; warn(...x: any[]): void };\n';
const guardados = new Map();
let libs, antigo;
const compila = codigo => {
  let js = '';
  const arquivo = (nome, versao) => {
    if (nome === 'aula.ts') return ts.createSourceFile(nome, codigo + '\nexport {};', versao, true); // export: os nomes da aula não brigam com os globais
    if (!guardados.has(nome)) {
      const texto = nome === '/console.d.ts' ? CONSOLE : libs[nome];
      if (texto === undefined) return;
      guardados.set(nome, ts.createSourceFile(nome, texto, versao));
    }
    return guardados.get(nome);
  };
  const casa = {
    getSourceFile: arquivo, getDefaultLibFileName: () => '/lib.es2022.d.ts', getDefaultLibLocation: () => '/', writeFile: (_, t) => { js = t; },
    getCurrentDirectory: () => '/', getCanonicalFileName: f => f, useCaseSensitiveFileNames: () => true, getNewLine: () => '\n',
    fileExists: f => f === 'aula.ts' || f === '/console.d.ts' || f in libs, readFile: f => libs[f],
  };
  const programa = antigo = ts.createProgram(['aula.ts', '/console.d.ts'], OPCOES, casa, antigo);
  const fonte = programa.getSourceFile('aula.ts');
  const d = [...programa.getSyntacticDiagnostics(fonte), ...programa.getSemanticDiagnostics(fonte)][0];
  if (d) return { erro: { original: `TS${d.code}: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`, linha: fonte.getLineAndCharacterOfPosition(d.start || 0).line + 1 } };
  programa.emit(fonte);
  return { js: js.replace(/^"use strict";\s*|^Object\.defineProperty\(exports.*$|^export \{\};\s*$/gm, '') };
};
fetch('typescript/libs.json').then(r => r.json()).then(l => { libs = l; compila('let a: number = 1;'); postMessage({ pronto: true }); }).catch(e => postMessage({ falhou: String(e) }));
onmessage = ({ data: { codigo } }) => {
  try { postMessage({ etapa: 'compilando' }); postMessage({ fim: compila(codigo) }); } catch (e) { postMessage({ falhou: String(e) }); }
};
