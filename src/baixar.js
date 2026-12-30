// Baixa um arquivo e só o entrega se o SHA-256 bater com o publicado.
const { net } = require('electron');
const fs = require('fs'), crypto = require('crypto');
module.exports = async function baixar(url, destino, sha256, tamanho, progresso) {
  if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error('Arquivo sem SHA-256 publicado.');
  if (!url.startsWith('https://github.com/Gustav4k/Primeira-Linha/releases/download/')) throw new Error('Endereço inesperado.');
  const r = await net.fetch(url);
  if (!r.ok) throw new Error('O GitHub respondeu ' + r.status);
  const parcial = destino + '.parcial', saida = fs.createWriteStream(parcial), conta = crypto.createHash('sha256');
  let falha;
  saida.on('error', e => { falha = e; });
  try {
    const total = +r.headers.get('content-length') || tamanho;
    let ja = 0, avisado = 0;
    for await (const pedaco of r.body) {
      if (falha) throw falha;
      conta.update(pedaco);
      ja += pedaco.length;
      if (!saida.write(pedaco)) await new Promise((ok, erro) => { saida.once('drain', ok); saida.once('error', erro); });
      if (Date.now() - avisado > 80) { avisado = Date.now(); progresso(Math.min(.999, ja / total)); }
    }
    await new Promise((ok, erro) => saida.end(e => e ? erro(e) : ok()));
    if (conta.digest('hex') !== sha256) throw new Error('O arquivo baixado não confere com o publicado. Nada foi instalado.');
    fs.renameSync(parcial, destino);
    progresso(1);
    return destino;
  } catch (e) {
    saida.destroy();
    fs.rm(parcial, { force: true }, () => {});
    throw e;
  }
};
