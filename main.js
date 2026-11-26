// Mockup Studio Pro — Electron main process
const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');

let win = null;
const stateFile = () => path.join(app.getPath('userData'), 'window-state.json');

function loadWindowState() {
  try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); }
  catch { return { width: 1440, height: 900, maximized: true }; }
}
function saveWindowState() {
  if (!win) return;
  const b = win.getNormalBounds();
  try { fs.writeFileSync(stateFile(), JSON.stringify({ ...b, maximized: win.isMaximized() })); } catch {}
}

function send(cmd) { if (win) win.webContents.send('menu', cmd); }

function buildMenu() {
  const template = [
    { label: '&File', submenu: [
      { label: 'New Project', accelerator: 'CmdOrCtrl+Alt+N', click: () => send('new') },
      { label: 'Open Project…', accelerator: 'CmdOrCtrl+O', click: () => send('open') },
      { label: 'Upload Design…', accelerator: 'CmdOrCtrl+U', click: () => send('upload') },
      { type: 'separator' },
      { label: 'Save Project…', accelerator: 'CmdOrCtrl+S', click: () => send('save') },
      { label: 'Export Mockup…', accelerator: 'CmdOrCtrl+E', click: () => send('export') },
      { type: 'separator' },
      { role: 'quit', label: 'Exit' }
    ]},
    { label: '&Edit', submenu: [
      { label: 'Undo', accelerator: 'CmdOrCtrl+Z', click: () => send('undo') },
      { label: 'Redo', accelerator: 'CmdOrCtrl+Y', click: () => send('redo') },
      { type: 'separator' },
      { label: 'Duplicate Product', accelerator: 'CmdOrCtrl+D', click: () => send('dup') },
      { label: 'Delete Product', click: () => send('del') },
      { type: 'separator' },
      { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }
    ]},
    { label: '&View', submenu: [
      { label: 'Fit Artboard', accelerator: 'CmdOrCtrl+0', click: () => send('fit') },
      { label: 'Actual Size', accelerator: 'CmdOrCtrl+1', click: () => send('actual') },
      { label: 'Zoom In', accelerator: 'CmdOrCtrl+=', click: () => send('zoomin') },
      { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', click: () => send('zoomout') },
      { type: 'separator' },
      { role: 'togglefullscreen' },
      { role: 'toggleDevTools', label: 'Developer Tools' }
    ]},
    { label: '&Help', submenu: [
      { label: 'About Mockup Studio Pro', click: () => dialog.showMessageBox(win, {
        type: 'info', title: 'About', message: `Mockup Studio Pro ${app.getVersion()}`,
        detail: 'Professional product mockup generator.\nEverything runs on your computer — no internet or API keys needed.'
      })}
    ]}
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const st = loadWindowState();
  win = new BrowserWindow({
    width: st.width || 1440, height: st.height || 900, x: st.x, y: st.y,
    minWidth: 1000, minHeight: 640,
    backgroundColor: '#141518',
    title: 'Mockup Studio Pro',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  if (st.maximized) win.maximize();
  win.once('ready-to-show', () => win.show());
  win.on('close', saveWindowState);
  win.on('closed', () => { win = null; });
  // open external links in the default browser, never inside the app
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

// Save a file chosen through the native Windows "Save As" dialog
ipcMain.handle('save-file', async (_e, { filename, data, kind }) => {
  const ext = path.extname(filename).slice(1).toLowerCase();
  const filters = ext === 'json' ? [{ name: 'Mockup Studio project', extensions: ['json'] }]
    : ext === 'jpg' ? [{ name: 'JPEG image', extensions: ['jpg', 'jpeg'] }]
    : [{ name: 'PNG image', extensions: ['png'] }];
  const lastDir = app.getPath(kind === 'json' ? 'documents' : 'pictures');
  const res = await dialog.showSaveDialog(win, { title: kind === 'json' ? 'Save project' : 'Export mockup', defaultPath: path.join(lastDir, filename), filters });
  if (res.canceled || !res.filePath) return { ok: false, canceled: true };
  const buf = typeof data === 'string' ? Buffer.from(data, 'utf8') : Buffer.from(data);
  await fs.promises.writeFile(res.filePath, buf);
  return { ok: true, path: res.filePath };
});
ipcMain.handle('show-in-folder', (_e, p) => { if (typeof p === 'string') shell.showItemInFolder(p); });
ipcMain.on('set-title', (_e, t) => { if (win && typeof t === 'string') win.setTitle(t.slice(0, 120)); });

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => { buildMenu(); createWindow(); });
  app.on('window-all-closed', () => app.quit());
}
