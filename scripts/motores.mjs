// Copia para app/motores/ só os arquivos dos pacotes npm que o app usa. Roda depois do npm install (npm run motores).
import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..'), nm = join(raiz, 'node_modules'), para = join(raiz, 'app/motores');
const copia = (de, ate) => cpSync(join(nm, de), join(para, ate), { recursive: true, dereference: true });

for (const p of ['pyodide', 'sql', 'typescript', 'java', 'clang', 'php', 'go']) rmSync(join(para, p), { recursive: true, force: true });
for (const f of ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) copia('pyodide/' + f, 'pyodide/' + f);
for (const f of ['sql-wasm.js', 'sql-wasm.wasm']) copia('sql.js/dist/' + f, 'sql/' + f);
copia('typescript/lib/typescript.js', 'typescript/typescript.js');
const libs = {};
for (const f of readdirSync(join(nm, 'typescript/lib'))) if (/^lib\.(es5|es20\d\d|decorators|scripthost)[\w.]*\.d\.ts$/.test(f)) libs['/' + f] = readFileSync(join(nm, 'typescript/lib', f), 'utf8');
writeFileSync(join(para, 'typescript/libs.json'), JSON.stringify(libs));
copia('@live-codes/java-wasm/dist', 'java');
rmSync(join(para, 'java/teavm/compiler.wasm-deobfuscator.wasm'), { force: true });
copia('@yowasp/clang/gen', 'clang');
copia('@bjorn3/browser_wasi_shim/dist', 'clang/wasi');
const php = readFileSync(join(nm, 'php-wasm/php8.4-web.mjs'), 'utf8').match(/[0-9a-f]{40}\.wasm/)[0];
for (const f of [...readdirSync(join(nm, 'php-wasm')).filter(f => f.endsWith('.mjs') && !/^php[\d-]/.test(f) && !f.includes('.d.')), 'php8.4-web.mjs', php]) copia('php-wasm/' + f, 'php/' + f);
for (const f of ['wasm_exec.js', 'yaegi-browser.wasm']) copia('yaegi-wasm/src/' + f, 'go/' + f);

const peso = d => readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? peso(join(d, e.name)) : statSync(join(d, e.name)).size), 0);
for (const e of readdirSync(para, { withFileTypes: true })) if (e.isDirectory()) console.log(e.name.padEnd(12), (peso(join(para, e.name)) / 1e6).toFixed(1), 'MB');

// Os cabeçalhos mais usados do C++ vão pré-compilados: sem isso, cada programa levaria 3 segundos.
const { runClang } = await import('../node_modules/@yowasp/clang/gen/bundle.js');
const { PRONTOS, OPCOES } = await import('../app/motores/cpp-prontos.js');
const r = await runClang(['clang++', ...OPCOES, '-x', 'c++-header', 'prontos.h', '-o', 'prontos.pch'], { 'prontos.h': PRONTOS }, { fetchProgress() {} });
writeFileSync(join(para, 'clang/prontos.pch'), r['prontos.pch']);
console.log('prontos.pch', (r['prontos.pch'].length / 1e6).toFixed(1), 'MB');
