// O .exe do app volta a ser o electron.exe original, byte a byte: antivírus com reputação por arquivo conhecem o oficial
// e desconfiam de um executável editado. O ícone e o nome das janelas vêm do próprio app.
const fs = require('fs'), path = require('path');
exports.default = async ctx => {
  if (ctx.electronPlatformName !== 'win32') return;
  fs.copyFileSync(path.join(__dirname, '..', 'node_modules', 'electron', 'dist', 'electron.exe'), path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.exe'));
};
