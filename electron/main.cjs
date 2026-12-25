const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, dialog, shell } = require('electron');

let mainWindow = null;

// Mesmo appId do instalador NSIS: o Windows reconhece a instalação
// anterior (GUID derivado do appId) e atualiza por cima, sem duplicar.
if (process.platform === 'win32') app.setAppUserModelId('com.kmz.eletronic');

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

  // Downloads (PDF exportado): sem tratar will-download, o Chromium pode
  // salvar o blob como .tmp. Força nome sugerido saneado em Downloads,
  // garantindo .pdf quando o conteúdo é PDF.
  win.webContents.session.on('will-download', (_event, item) => {
    let name = path.basename(item.getFilename() || 'eletronic.pdf')
      .replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
    if (item.getMimeType() === 'application/pdf' && !/\.pdf$/i.test(name)) {
      name = name.replace(/\.[^.]*$/, '') + '.pdf';
    }
    item.setSavePath(path.join(app.getPath('downloads'), name));
  });

  win.loadFile(path.join(__dirname, 'www', 'index.html'));
  return win;
}

// Sugere (uma vez, sem forçar) criar atalho na área de trabalho e no
// menu Iniciar — só na versão portátil. Na instalada, quem decide é a
// opção marcada no instalador NSIS (área de trabalho) + menu Iniciar,
// então não perguntamos de novo aqui. Alvo é o arquivo portátil
// original, não o executável temporário extraído.
async function maybeSuggestShortcut(win) {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  if (!process.env.PORTABLE_EXECUTABLE_FILE) return;
  const flagFile = path.join(app.getPath('userData'), 'shortcut-prompt.json');
  const desktopLink = path.join(app.getPath('desktop'), 'EletroNIC.lnk');
  const startLink = path.join(app.getPath('appData'),
    'Microsoft', 'Windows', 'Start Menu', 'Programs', 'EletroNIC.lnk');
  if (fs.existsSync(flagFile) || fs.existsSync(desktopLink) || fs.existsSync(startLink)) return;
  const target = process.env.PORTABLE_EXECUTABLE_FILE;
  const { response } = await dialog.showMessageBox(win, {
    type: 'question',
    buttons: ['Criar atalho', 'Agora não'],
    defaultId: 0,
    cancelId: 1,
    title: 'EletroNIC',
    message: 'Quer criar um atalho do EletroNIC?',
    detail: 'Cria atalho na área de trabalho e no menu Iniciar para abrir sem procurar o arquivo. Você pode apagar depois.',
  });
  try { fs.mkdirSync(path.dirname(flagFile), { recursive: true }); fs.writeFileSync(flagFile, '{}'); } catch (_) {}
  if (response !== 0) return;
  const opts = { target, cwd: path.dirname(target), description: 'EletroNIC — eletrônica digital' };
  try { shell.writeShortcutLink(desktopLink, 'create', opts); } catch (_) {}
  try {
    fs.mkdirSync(path.dirname(startLink), { recursive: true });
    shell.writeShortcutLink(startLink, 'create', opts);
  } catch (_) {}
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
    const win = createWindow();
    win.webContents.once('did-finish-load', () => { maybeSuggestShortcut(win).catch(() => {}); });
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
