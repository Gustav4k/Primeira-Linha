// Atualizações: lê latest.json do repositório (sem o limite de pedidos da API) e instala só o que bate com o SHA-256.
const { app, net } = require('electron');
const path = require('path'), os = require('os'), { spawn } = require('child_process');
const baixarArquivo = require('./baixar');

const FONTE = (!app.isPackaged && process.env.PRIMEIRA_LATEST) || 'https://raw.githubusercontent.com/Gustav4k/Primeira-Linha/main/latest.json';
const VERSAO = /^\d+\.\d+\.\d+$/;
function maisNova(a, b) { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; }

let nova = null, baixando = null;
async function procurar() {
  const r = await net.fetch(FONTE + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' });
  if (!r.ok) throw new Error('O GitHub respondeu ' + r.status);
  const j = await r.json(), lista = l => (Array.isArray(l) ? l : []).slice(0, 30).map(t => String(t).slice(0, 400));
  if (!VERSAO.test(j.versao)) throw new Error('Resposta inesperada do GitHub.');
  nova = maisNova(j.versao, app.getVersion()) ? { versao: j.versao, data: String(j.data || '').slice(0, 10), tamanho: +j.tamanho || 0, sha256: String(j.sha256), novidades: lista(j.novidades), correcoes: lista(j.correcoes) } : null;
  return nova;
}
const baixar = progresso => {
  if (!nova) return Promise.reject(new Error('Nenhuma atualização disponível.'));
  const { versao, sha256, tamanho } = nova, nome = `Primeira-Linha-Setup-${versao}.exe`;
  return baixando ||= baixarArquivo(`https://github.com/Gustav4k/Primeira-Linha/releases/download/v${versao}/${nome}`, path.join(os.tmpdir(), nome), sha256, tamanho, progresso).finally(() => { baixando = null; });
};
// Instala em silêncio e reabre o app novo; este fecha.
function instalar(arquivo) {
  spawn(arquivo, ['/S', '--force-run'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  setTimeout(() => app.quit(), 600);
}
module.exports = { procurar, baixar, instalar, maisNova };
