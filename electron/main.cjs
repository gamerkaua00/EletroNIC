const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, shell } = require('electron');

let mainWindow = null;

// Ícone da janela só se o asset existir de verdade (no pacote, o workflow
// copia www/ — que já traz icon.png — para electron/www/; em dev, o ícone
// 512px fica em ../assets/). Sem asset, o Electron usa o ícone padrão em
// vez de falhar ao abrir a janela.
function resolveWindowIcon() {
  const candidates = [
    path.join(__dirname, 'www', 'icon.png'),
    path.join(__dirname, '..', 'assets', 'icon-512.png'),
    path.join(__dirname, 'icon.png'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate));
}

function createWindow() {
  const icon = resolveWindowIcon();
  const win = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 420,
    minHeight: 640,
    backgroundColor: '#0a0c10',
    autoHideMenuBar: true,
    title: 'EletroNIC',
    ...(icon ? { icon } : {}),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  mainWindow = win;
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });

  // O app é local (file://): nenhuma navegação da página para fora dele.
  // Links http(s)/mailto abrem no navegador/cliente padrão, nunca dentro
  // da janela do app.
  win.webContents.on('will-navigate', (event, url) => {
    // blob: é o download do PDF exportado (object URL criado pela própria
    // página) — bloquear aqui mataria a exportação no Windows.
    if (url.startsWith('file://') || url.startsWith('blob:')) return;
    event.preventDefault();
    if (/^(https?|mailto):/i.test(url)) shell.openExternal(url);
  });
  win.webContents.on('will-attach-webview', (event) => {
    event.preventDefault();
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?|mailto):/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  // Sem câmera, microfone, geolocalização etc.: qualquer pedido de
  // permissão da página é negado.
  win.webContents.session.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
  win.webContents.session.setPermissionCheckHandler(() => false);

  win.loadFile(path.join(__dirname, 'www', 'index.html'));
  return win;
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  // Segunda abertura do EXE não cria outra janela: traz a existente para
  // frente (restaurando se estiver minimizada).
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });
  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
