const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { app, BrowserWindow, session, shell } = require('electron');

let mainWindow = null;
let serverHandle = null;

async function bootApp() {
  const port = Number(process.env.CHESS_PORT || 3001);
  process.env.CHESS_DATA_DIR = path.join(app.getPath('userData'), 'donan-chess-data');

  // Start embedded multiplayer + static server (reuse if port 3001 is already active)
  try {
    const serverModUrl = pathToFileURL(path.join(__dirname, '../server/index.mjs')).href;
    const mod = await import(serverModUrl);
    serverHandle = await mod.startServer(port);
  } catch (err) {
    if (err && err.code === 'EADDRINUSE') {
      serverHandle = null;
    } else {
      console.error('Server boot error:', err);
    }
  }

  mainWindow = new BrowserWindow({
    width: 1380,
    height: 880,
    minWidth: 920,
    minHeight: 640,
    title: 'Donan Chess — Play Chess Online',
    backgroundColor: '#0a0f16',
    autoHideMenuBar: true,
    icon: path.join(__dirname, '../public/icon-512.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  const targetUrl = process.env.ELECTRON_URL || `http://127.0.0.1:${port}`;
  await mainWindow.loadURL(targetUrl);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
  return bootApp();
});

app.on('window-all-closed', () => {
  if (serverHandle && serverHandle.server) {
    try {
      serverHandle.server.close();
    } catch {
      // ignore
    }
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    bootApp();
  }
});
