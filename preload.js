// Safe bridge between the app page and Windows (native Save dialog, menu, title)
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,
  saveFile: (filename, data, kind) => ipcRenderer.invoke('save-file', { filename, data, kind }),
  showInFolder: p => ipcRenderer.invoke('show-in-folder', p),
  setTitle: t => ipcRenderer.send('set-title', t),
  onMenu: cb => ipcRenderer.on('menu', (_e, cmd) => cb(cmd))
});
