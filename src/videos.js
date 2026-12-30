// Vídeos: ficam em uma release separada e são baixados uma vez só, para o app e as atualizações continuarem leves.
const { app } = require('electron');
const fs = require('fs'), path = require('path');
const baixarArquivo = require('./baixar');
const LISTA = require('../app/videos/videos.json');
const pasta = () => path.join(app.getPath('userData'), 'videos');
const caminho = id => path.join(pasta(), LISTA.videos[id].arquivo);
const tem = id => { try { return fs.statSync(caminho(id)).size === LISTA.videos[id].tamanho; } catch { return false; } };
const andando = {};
module.exports = {
  pasta,
  estado: () => Object.fromEntries(Object.keys(LISTA.videos).map(id => [id, tem(id)])),
  baixar(id, progresso) {
    if (!Object.hasOwn(LISTA.videos, id)) throw new Error('Vídeo desconhecido.');
    if (tem(id)) return true;
    const v = LISTA.videos[id];
    fs.mkdirSync(pasta(), { recursive: true });
    return andando[id] ||= baixarArquivo(`https://github.com/Gustav4k/Primeira-Linha/releases/download/${LISTA.release}/${v.arquivo}`, caminho(id), v.sha256, v.tamanho, progresso).then(() => true).finally(() => { delete andando[id]; });
  },
  apagar(id) {
    for (const v of id ? [id] : Object.keys(LISTA.videos)) if (Object.hasOwn(LISTA.videos, v)) fs.rmSync(caminho(v), { force: true });
  },
};
