const { contextBridge, ipcRenderer } = require('electron');
const pede = nome => (...a) => ipcRenderer.invoke(nome, ...a);
const ouve = nome => fn => { ipcRenderer.on(nome, (_, d) => fn(d)); };
contextBridge.exposeInMainWorld('ponte', {
  janela: pede('janela'), sobre: pede('sobre'), zoom: pede('zoom'), csharp: pede('csharp'), procurar: pede('procurar'), baixar: pede('baixar'),
  videos: pede('videos'), baixarVideo: pede('video-baixar'), apagarVideo: pede('video-apagar'), github: pede('github'), exportar: pede('exportar'), importar: pede('importar'),
  aoJanela: ouve('janela'), aoCsharp: ouve('csharp'), aoBaixar: ouve('baixando'), aoVideo: ouve('video'),
});
