import path from 'node:path';
import { app, BrowserWindow, net, protocol, shell } from 'electron';
import { pathToFileURL } from 'node:url';

const GAME = path.join(import.meta.dirname, '..', 'dist');
const HOME = 'agentopolis://game/';

// A scheme of our own gives the game a fixed origin, so saved progress survives moving or updating the app.
protocol.registerSchemesAsPrivileged([{ scheme: 'agentopolis', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

function serveGame(request) {
  const { pathname } = new URL(request.url);
  const file = path.join(GAME, pathname === '/' ? 'index.html' : decodeURIComponent(pathname));
  if (!file.startsWith(GAME + path.sep)) return new Response('Not found', { status: 404 });
  return net.fetch(pathToFileURL(file).toString()).catch(() => new Response('Not found', { status: 404 }));
}

function openWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#344eea',
    title: 'Agentopolis',
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });

  // Links to other sites, such as a mission brief, open in the player's own browser.
  const openOutside = (url) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
  };
  window.webContents.setWindowOpenHandler(({ url }) => {
    openOutside(url);
    return { action: 'deny' };
  });
  window.webContents.on('will-navigate', (event, url) => {
    if (url.startsWith(HOME)) return;
    event.preventDefault();
    openOutside(url);
  });

  void window.loadURL(HOME);
}

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    const [window] = BrowserWindow.getAllWindows();
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
  // Not a top-level await: Electron is ready only after this file has finished loading.
  void app.whenReady().then(() => {
    protocol.handle('agentopolis', serveGame);
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) openWindow();
    });
    openWindow();
  });
} else {
  app.quit();
}
