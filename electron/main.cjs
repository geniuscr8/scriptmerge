'use strict';

const { app, BrowserWindow, net, protocol, session, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;
const RENDERER_DIR = path.join(__dirname, '..', 'dist');
const APP_ORIGIN = 'app://bundle';

// The renderer may write to the clipboard (copy bundle), nothing else.
const ALLOWED_PERMISSIONS = new Set(['clipboard-sanitized-write']);

// Serve the built renderer from a privileged custom scheme instead of
// file://, so ES modules and fetch() behave like a normal secure origin.
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: { standard: true, secure: true, supportFetchAPI: true },
  },
]);

function notFound() {
  return new Response('Not found', { status: 404 });
}

function registerAppProtocol() {
  protocol.handle('app', async (request) => {
    let filePath;
    try {
      const { pathname } = new URL(request.url);
      const relative = decodeURIComponent(
        pathname === '/' ? '/index.html' : pathname,
      ).replace(/^\/+/, '');
      filePath = path.normalize(path.join(RENDERER_DIR, relative));
    } catch {
      return notFound();
    }

    if (!filePath.startsWith(RENDERER_DIR + path.sep)) {
      return notFound();
    }
    try {
      return await net.fetch(pathToFileURL(filePath).toString());
    } catch {
      return notFound();
    }
  });
}

function isAllowedNavigation(url) {
  try {
    const parsed = new URL(url);
    if (DEV_SERVER_URL) {
      return parsed.origin === new URL(DEV_SERVER_URL).origin;
    }
    return parsed.protocol === 'app:' && parsed.host === 'bundle';
  } catch {
    return false;
  }
}

function openExternal(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      shell.openExternal(parsed.toString()).catch(() => undefined);
    }
  } catch {
    /* ignore malformed URLs */
  }
}

// Hardening applied to every web contents, not just the main window.
function hardenWebContents(contents) {
  contents.on('will-navigate', (event, url) => {
    if (!isAllowedNavigation(url)) event.preventDefault();
  });
  contents.on('will-attach-webview', (event) => event.preventDefault());
  contents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: 'deny' };
  });
}

function hardenSession(ses) {
  ses.setPermissionRequestHandler((_contents, permission, callback) => {
    callback(ALLOWED_PERMISSIONS.has(permission));
  });
  ses.setPermissionCheckHandler((_contents, permission) =>
    ALLOWED_PERMISSIONS.has(permission),
  );
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 900,
    minHeight: 600,
    autoHideMenuBar: true,
    backgroundColor: '#07080a',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
    },
  });

  if (DEV_SERVER_URL) {
    win.loadURL(DEV_SERVER_URL);
  } else {
    win.loadURL(`${APP_ORIGIN}/index.html`);
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  app.on('web-contents-created', (_event, contents) => {
    hardenWebContents(contents);
  });

  app.whenReady().then(() => {
    registerAppProtocol();
    hardenSession(session.defaultSession);
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
