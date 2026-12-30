// C e C++: o clang compila aqui dentro e o programa roda isolado (WASI), sem acesso ao computador.
import { runClang } from './clang/bundle.js';
import { PRONTOS, OPCOES } from './cpp-prontos.js';
import { WASI, OpenFile, File, Fd, wasi as defs } from './clang/wasi/index.js';

class Saida extends Fd {
  constructor() { super(); this.leitor = new TextDecoder(); this.tamanho = 0; }
  fd_filestat_get() { return { ret: 0, filestat: new defs.Filestat(0n, defs.FILETYPE_CHARACTER_DEVICE, 0n) }; }
  fd_fdstat_get() { const f = new defs.Fdstat(defs.FILETYPE_CHARACTER_DEVICE, 0); f.fs_rights_base = BigInt(defs.RIGHTS_FD_WRITE); return { ret: 0, fdstat: f }; }
  fd_write(dados) {
    if ((this.tamanho += dados.length) < 200000) postMessage({ parte: this.leitor.decode(dados, { stream: true }) });
    return { ret: 0, nwritten: dados.length };
  }
}
let pch;
const compila = async (codigo, cpp) => {
  const arquivo = cpp ? 'aula.cpp' : 'aula.c';
  let avisos = '';
  const nota = b => { if (b) avisos += new TextDecoder().decode(b); };
  try {
    const r = await runClang([cpp ? 'clang++' : 'clang', ...(cpp ? [...OPCOES, '-include-pch', 'prontos.pch'] : ['-std=c17', '-O0']), '-fno-color-diagnostics', '-Wall', '-Wno-unused', arquivo, '-o', 'aula.wasm'], { [arquivo]: codigo, ...(cpp && { 'prontos.pch': pch, 'prontos.h': PRONTOS }) }, { stdout: nota, stderr: nota, fetchProgress() {} });
    return { wasm: r['aula.wasm'], avisos };
  } catch (e) {
    if (!avisos) throw e;
    return { avisos };
  }
};
onmessage = async ({ data: { codigo, lang } }) => {
  try {
    postMessage({ etapa: 'compilando' });
    const { wasm, avisos } = await compila(codigo, lang === 'cpp');
    const m = /aula\.c(?:pp)?:(\d+):\d+: (?:fatal )?error: (.+)/.exec(avisos);
    if (!wasm) {
      const falta = /undefined symbol: (\S+)/.exec(avisos);
      return postMessage({ fim: { erro: { original: m ? m[2] : falta ? 'undefined symbol: ' + falta[1] : avisos.slice(0, 400), linha: m ? +m[1] : null } } });
    }
    const alerta = [...avisos.matchAll(/aula\.c(?:pp)?:(\d+):\d+: warning: (.+)/g)].map(x => ({ linha: +x[1], original: x[2] }))[0];
    const saida = new Saida();
    const w = new WASI(['aula'], [], [new OpenFile(new File([])), saida, new Saida()]);
    const { instance } = await WebAssembly.instantiate(wasm, { wasi_snapshot_preview1: w.wasiImport });
    postMessage({ etapa: 'rodando' });
    try { w.start(instance); } catch (e) { return postMessage({ fim: { erro: { original: String(e.message || e), linha: null }, alerta } }); }
    postMessage({ fim: { erro: null, alerta } });
  } catch (e) { postMessage({ falhou: String(e.stack || e) }); }
};
// Aquece: a primeira compilação carrega o compilador inteiro.
const ligar = async () => {
  if (self.name !== 'cpp') return compila('int main(void){return 0;}', false);
  pch = new Uint8Array(await (await fetch('clang/prontos.pch')).arrayBuffer());
  return compila('int main(){return 0;}', true);
};
ligar().then(() => postMessage({ pronto: true }), e => postMessage({ falhou: String(e) }));
