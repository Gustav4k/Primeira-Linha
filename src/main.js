// Processo principal: janela sem moldura, arquivos do app por app://, C#, vídeos e atualizações.
const { app, BrowserWindow, ipcMain, protocol, shell, dialog, screen, Menu } = require('electron');
const fs = require('fs'), path = require('path');
const { Readable } = require('stream');

const TESTE = !app.isPackaged && !!process.env.PRIMEIRA_TESTE;
if (process.env.PRIMEIRA_PERFIL && !app.isPackaged) app.setPath('userData', process.env.PRIMEIRA_PERFIL);
app.setAppUserModelId('io.github.gustav4k.primeiralinha');
if (TESTE) { app.commandLine.appendSwitch('mute-audio'); app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion'); }
if (!app.requestSingleInstanceLock()) app.quit();

const atualizador = require('./atualizador'), csharp = require('./csharp'), videos = require('./videos');
const APP = path.join(__dirname, '..', 'app');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);

const TIPOS = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', wasm: 'application/wasm', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', mp4: 'video/mp4', vtt: 'text/vtt; charset=utf-8' };
// A tela do app não executa script escrito dentro do HTML; 'unsafe-eval' é necessário para conferir as respostas e para o WebAssembly.
const CSP_APP = "default-src 'none'; script-src 'self' blob: 'unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' app://video; connect-src 'self' blob: data:; frame-src app://quadro; base-uri 'none'; form-action 'none'";
// O quadro mostra a página que a pessoa escreveu: roda o script dela, mas sem internet e sem acesso ao app.
const CSP_QUADRO = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; sandbox allow-scripts";

function servir(pedido) {
  const url = new URL(pedido.url);
  const raiz = url.host === 'primeira' ? APP : url.host === 'video' ? videos.pasta() : null;
  if (url.host === 'quadro') return new Response(fs.readFileSync(path.join(APP, 'quadro.html')), { headers: { 'content-type': TIPOS.html, 'content-security-policy': CSP_QUADRO } });
  if (!raiz) return new Response('', { status: 404 });
  const arquivo = path.join(raiz, decodeURIComponent(url.pathname));
  if (!arquivo.startsWith(raiz + path.sep)) return new Response('', { status: 403 });
  let total;
  try { total = fs.statSync(arquivo); if (!total.isFile()) throw 0; total = total.size; } catch { return new Response('', { status: 404 }); }
  const cabecas = { 'content-type': TIPOS[path.extname(arquivo).slice(1)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff' };
  if (url.host === 'primeira') cabecas['content-security-policy'] = CSP_APP;
  const faixa = /^bytes=(\d*)-(\d*)$/.exec(pedido.headers.get('range') || '');
  let de = 0, ate = total - 1;
  if (faixa && total) {
    if (faixa[1]) { de = +faixa[1]; if (faixa[2]) ate = Math.min(ate, +faixa[2]); } else de = Math.max(0, total - +faixa[2]);
    if (de > ate) return new Response('', { status: 416, headers: { 'content-range': `bytes */${total}` } });
    cabecas['content-range'] = `bytes ${de}-${ate}/${total}`;
  }
  cabecas['content-length'] = String(total ? ate - de + 1 : 0);
  const corpo = total ? Readable.toWeb(fs.createReadStream(arquivo, { start: de, end: ate })) : null;
  return new Response(corpo, { status: faixa ? 206 : 200, headers: cabecas });
}

/* ---------- Janela ---------- */

let janela;
const arqJanela = () => path.join(app.getPath('userData'), 'janela.json');
function abrir() {
  let g = {};
  try { g = JSON.parse(fs.readFileSync(arqJanela(), 'utf8')); } catch { /* primeira vez */ }
  const tela = screen.getPrimaryDisplay().workAreaSize;
  const cabe = Number.isFinite(g.x) && screen.getAllDisplays().some(d => g.x < d.workArea.x + d.workArea.width - 80 && g.x + g.width > d.workArea.x + 80 && g.y >= d.workArea.y - 10 && g.y < d.workArea.y + d.workArea.height - 60);
  janela = new BrowserWindow({
    width: Math.min(1320, tela.width - 60), height: Math.min(860, tela.height - 40), ...(cabe ? { x: g.x, y: g.y, width: g.width, height: g.height } : {}),
    minWidth: 860, minHeight: 600, frame: false, show: false, backgroundColor: '#17151f', title: 'Primeira Linha',
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
    webPreferences: { preload: path.join(__dirname, 'ponte.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: !TESTE, spellcheck: false },
  });
  if (g.max) janela.maximize();
  // Nos testes a janela fica fora da área visível: anima de verdade sem aparecer na tela nem na barra de tarefas.
  if (TESTE) { janela.setSkipTaskbar(true); janela.setPosition(-6000, 0); janela.once('ready-to-show', () => janela.showInactive()); }
  if (!TESTE) { janela.once('ready-to-show', () => janela.show()); setTimeout(() => janela.isDestroyed() || janela.show(), 4000); }
  const avisa = () => janela.webContents.send('janela', { max: janela.isMaximized(), cheia: janela.isFullScreen() });
  for (const e of ['maximize', 'unmaximize', 'enter-full-screen', 'leave-full-screen']) janela.on(e, avisa);
  janela.on('close', () => { if (TESTE) return; try { fs.writeFileSync(arqJanela(), JSON.stringify({ ...janela.getNormalBounds(), max: janela.isMaximized() })); } catch { /* sem disco: abre no tamanho padrão */ } });
  janela.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  janela.webContents.on('will-navigate', e => e.preventDefault());
  janela.loadURL('app://primeira/index.html');
}
app.on('second-instance', () => { if (!janela) return; if (janela.isMinimized()) janela.restore(); janela.show(); janela.focus(); });
app.on('window-all-closed', () => app.quit());

/* ---------- O que a tela pode pedir ---------- */

// Só a página do app fala com o processo principal; o quadro da pessoa não tem a ponte, e aqui é conferido de novo.
const atende = (nome, fn) => ipcMain.handle(nome, (e, ...a) => {
  if (e.senderFrame !== e.sender.mainFrame || !e.senderFrame.url.startsWith('app://primeira/')) throw new Error('pedido recusado');
  return fn(...a);
});
atende('janela', acao => {
  if (acao === 'minimizar') janela.minimize();
  if (acao === 'maximizar') janela.isMaximized() ? janela.unmaximize() : janela.maximize();
  if (acao === 'fechar') janela.close();
});
atende('sobre', () => ({ versao: app.getVersion(), electron: process.versions.electron, csharp: csharp.existe(), teste: TESTE && !process.env.PRIMEIRA_LATEST }));
atende('zoom', z => janela.webContents.setZoomFactor(Math.min(1.5, Math.max(.8, +z || 1))));
atende('csharp', codigo => csharp.rodar(String(codigo), t => janela.webContents.send('csharp', t)));
atende('procurar', () => atualizador.procurar());
atende('baixar', () => atualizador.baixar(p => { janela.webContents.send('baixando', p); janela.setProgressBar(p < 1 ? p : -1); }).then(atualizador.instalar));
atende('videos', () => videos.estado());
atende('video-baixar', id => videos.baixar(String(id), p => janela.webContents.send('video', { id, p })));
atende('video-apagar', id => videos.apagar(id && String(id)));
atende('github', () => shell.openExternal('https://github.com/Gustav4k/Primeira-Linha'));
atende('exportar', async texto => {
  const r = await dialog.showSaveDialog(janela, { title: 'Guardar meu progresso', defaultPath: 'primeira-linha-progresso.json', filters: [{ name: 'Progresso', extensions: ['json'] }] });
  if (r.canceled) return false;
  fs.writeFileSync(r.filePath, String(texto));
  return true;
});
atende('importar', async () => {
  const r = await dialog.showOpenDialog(janela, { title: 'Trazer um progresso guardado', filters: [{ name: 'Progresso', extensions: ['json'] }], properties: ['openFile'] });
  if (r.canceled || fs.statSync(r.filePaths[0]).size > 20e6) return null;
  return fs.readFileSync(r.filePaths[0], 'utf8');
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', servir);
  abrir();
});
