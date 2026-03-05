const { app, BrowserWindow, ipcMain, shell, dialog, Menu, Tray, nativeImage, clipboard, globalShortcut } = require('electron');
const path = require('path');
const os = require('os');
const fs = require('fs');
const { exec, execSync } = require('child_process');
const dns = require('dns');
const net = require('net');

// ── Keep reference to prevent GC ──
let mainWindow = null;
let tray = null;
let splashWindow = null;

// ── Security: Disable remote module ──
app.enableSandbox = false;

// ── Single instance lock ──
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

// ── Create splash screen ──
function createSplash() {
  splashWindow = new BrowserWindow({
    width: 480,
    height: 300,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    center: true,
    webPreferences: { nodeIntegration: false }
  });

  const splashHTML = `<!DOCTYPE html>
<html>
<head>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body {
    background: #050608;
    color: #c8d0dc;
    font-family: 'Courier New', monospace;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    height: 100vh;
    border: 1px solid #7a1521;
    box-shadow: 0 0 60px rgba(230,57,70,0.3);
  }
  .flag { width:48px;height:48px;background:#e63946;clip-path:polygon(0 0,100% 15%,100% 85%,0 100%);box-shadow:0 0 24px #ff1a2e;margin-bottom:20px;animation:pulse 1.5s ease-in-out infinite; }
  @keyframes pulse { 0%,100%{box-shadow:0 0 12px #ff1a2e} 50%{box-shadow:0 0 30px #ff1a2e,0 0 60px rgba(230,57,70,0.4)} }
  h1 { font-size:28px;letter-spacing:8px;color:#fff;margin-bottom:4px; }
  h1 span { color:#e63946; }
  .sub { font-size:10px;letter-spacing:3px;color:#5a6478;margin-bottom:28px; }
  .bar-wrap { width:320px;height:2px;background:#1a1f2a;margin-bottom:12px; }
  .bar { height:100%;background:#e63946;box-shadow:0 0 8px #e63946;width:0%;animation:load 2.2s ease-out forwards; }
  @keyframes load { to { width:100%; } }
  .status { font-size:10px;color:#5a6478;letter-spacing:2px;animation:blink 0.8s step-end infinite; }
  @keyframes blink { 50%{opacity:0} }
</style>
</head>
<body>
  <div class="flag"></div>
  <h1>ANON<span>-IRAN</span></h1>
  <div class="sub">ETHICAL SECURITY ENGINEERING PLATFORM</div>
  <div class="bar-wrap"><div class="bar"></div></div>
  <div class="status">INITIALIZING SYSTEMS...</div>
</body>
</html>`;

  splashWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(splashHTML)}`);
}

// ── Create main window ──
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#050608',
    show: false,
    icon: path.join(__dirname, 'src', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,  // allow cross-origin fetch for API calls
      allowRunningInsecureContent: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  // Show after load
  mainWindow.webContents.once('did-finish-load', () => {
    setTimeout(() => {
      if (splashWindow && !splashWindow.isDestroyed()) {
        splashWindow.close();
        splashWindow = null;
      }
      mainWindow.show();
      mainWindow.focus();
    }, 2400);
  });

  mainWindow.on('closed', () => { mainWindow = null; });

  // Open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Build custom menu
  buildMenu();
}

// ── Custom application menu ──
function buildMenu() {
  const template = [
    {
      label: 'ANON-IRAN',
      submenu: [
        { label: 'About ANON-IRAN v2.5.0', click: () => showAbout() },
        { type: 'separator' },
        { label: 'Minimize', accelerator: 'CmdOrCtrl+M', click: () => mainWindow.minimize() },
        { label: 'Toggle Fullscreen', accelerator: 'F11', click: () => mainWindow.setFullScreen(!mainWindow.isFullScreen()) },
        { type: 'separator' },
        { label: 'Quit', accelerator: 'CmdOrCtrl+Q', click: () => app.quit() }
      ]
    },
    {
      label: 'Tools',
      submenu: [
        { label: 'Reload Platform', accelerator: 'CmdOrCtrl+R', click: () => mainWindow.reload() },
        { label: 'Open DevTools', accelerator: 'F12', click: () => mainWindow.webContents.toggleDevTools() },
        { type: 'separator' },
        { label: 'Copy to Clipboard', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: 'Paste', accelerator: 'CmdOrCtrl+V', role: 'paste' }
      ]
    },
    {
      label: 'Export',
      submenu: [
        { label: 'Save Report as TXT', click: () => mainWindow.webContents.send('menu-export-report') },
        { label: 'Export IOC CSV', click: () => mainWindow.webContents.send('menu-export-ioc') },
        { label: 'Take Screenshot', click: () => takeScreenshot() }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function showAbout() {
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: 'ANON-IRAN',
    message: 'ANON-IRAN v2.5.0',
    detail: 'Ethical Security Engineering Platform\n\n224 Security Tools\n16 Active Modules\n\nFor authorized use only.\nPTES / OWASP Conduct Standard.',
    buttons: ['OK']
  });
}

async function takeScreenshot() {
  const image = await mainWindow.webContents.capturePage();
  const { filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Save Screenshot',
    defaultPath: path.join(os.homedir(), 'Desktop', 'anon-iran-screenshot.png'),
    filters: [{ name: 'PNG Image', extensions: ['png'] }]
  });
  if (filePath) {
    fs.writeFileSync(filePath, image.toPNG());
    shell.openPath(path.dirname(filePath));
  }
}

// ══════════════════════════════════════════
// ── IPC HANDLERS — Native OS Functions ──
// ══════════════════════════════════════════

// Window controls
ipcMain.handle('window-minimize', () => mainWindow.minimize());
ipcMain.handle('window-maximize', () => {
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.handle('window-close', () => app.quit());
ipcMain.handle('window-is-maximized', () => mainWindow.isMaximized());

// Clipboard
ipcMain.handle('clipboard-write', (e, text) => {
  clipboard.writeText(text);
  return true;
});
ipcMain.handle('clipboard-read', () => clipboard.readText());

// System info
ipcMain.handle('get-system-info', () => ({
  platform: process.platform,
  arch: process.arch,
  hostname: os.hostname(),
  release: os.release(),
  cpus: os.cpus().length,
  totalMem: Math.round(os.totalmem() / 1024 / 1024 / 1024 * 10) / 10,
  freeMem: Math.round(os.freemem() / 1024 / 1024 / 1024 * 10) / 10,
  uptime: Math.round(os.uptime() / 3600 * 10) / 10,
  networkInterfaces: getNetworkInterfaces(),
  homeDir: os.homedir(),
  tmpDir: os.tmpdir(),
  nodeVersion: process.versions.node,
  electronVersion: process.versions.electron
}));

function getNetworkInterfaces() {
  const ifaces = os.networkInterfaces();
  const result = [];
  for (const [name, addrs] of Object.entries(ifaces)) {
    for (const addr of addrs) {
      if (!addr.internal) {
        result.push({ name, address: addr.address, family: addr.family, mac: addr.mac });
      }
    }
  }
  return result;
}

// Native DNS lookup
ipcMain.handle('dns-lookup', async (e, hostname) => {
  return new Promise((resolve) => {
    dns.resolve4(hostname, (err4, v4) => {
      dns.resolve6(hostname, (err6, v6) => {
        dns.resolveMx(hostname, (errMx, mx) => {
          dns.resolveNs(hostname, (errNs, ns) => {
            resolve({
              ipv4: err4 ? [] : v4,
              ipv6: err6 ? [] : v6,
              mx: errMx ? [] : mx,
              ns: errNs ? [] : ns
            });
          });
        });
      });
    });
  });
});

// TCP port check
ipcMain.handle('tcp-check', async (e, host, port) => {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const timeout = 3000;
    socket.setTimeout(timeout);
    socket.on('connect', () => { socket.destroy(); resolve({ open: true, port }); });
    socket.on('timeout', () => { socket.destroy(); resolve({ open: false, port, reason: 'timeout' }); });
    socket.on('error', (err) => { resolve({ open: false, port, reason: err.code }); });
    socket.connect(port, host);
  });
});

// Port scanner (multiple ports)
ipcMain.handle('scan-ports', async (e, host, ports) => {
  const results = await Promise.all(
    ports.map(port => new Promise(resolve => {
      const socket = new net.Socket();
      socket.setTimeout(2000);
      socket.on('connect', () => { socket.destroy(); resolve({ port, open: true }); });
      socket.on('timeout', () => { socket.destroy(); resolve({ port, open: false }); });
      socket.on('error', () => { resolve({ port, open: false }); });
      socket.connect(port, host);
    }))
  );
  return results;
});

// Execute system command (whois, nslookup, etc.)
ipcMain.handle('exec-command', async (e, cmd) => {
  const ALLOWED = ['nslookup', 'ping', 'tracert', 'traceroute', 'whois', 'nmap', 'netstat', 'ipconfig', 'ifconfig', 'arp', 'route', 'curl', 'wget', 'dig', 'host'];
  const base = cmd.trim().split(' ')[0].toLowerCase();
  if (!ALLOWED.some(a => base.includes(a))) {
    return { error: 'Command not in allowlist', output: '' };
  }
  return new Promise((resolve) => {
    exec(cmd, { timeout: 15000, maxBuffer: 1024 * 512 }, (err, stdout, stderr) => {
      resolve({ output: stdout || stderr, error: err ? err.message : null });
    });
  });
});

// Save file dialog
ipcMain.handle('save-file', async (e, { content, filename, ext, label }) => {
  const { filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Save File',
    defaultPath: path.join(os.homedir(), 'Desktop', filename),
    filters: [{ name: label || ext.toUpperCase(), extensions: [ext] }]
  });
  if (filePath) {
    fs.writeFileSync(filePath, content, 'utf8');
    shell.openPath(path.dirname(filePath));
    return { saved: true, path: filePath };
  }
  return { saved: false };
});

// Open file dialog
ipcMain.handle('open-file', async (e, { filters }) => {
  const { filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'Open File',
    properties: ['openFile'],
    filters: filters || [{ name: 'All Files', extensions: ['*'] }]
  });
  if (filePaths && filePaths[0]) {
    const content = fs.readFileSync(filePaths[0], 'utf8');
    return { content, path: filePaths[0] };
  }
  return null;
});

// Open URL in browser
ipcMain.handle('open-url', (e, url) => shell.openExternal(url));

// Show notification
ipcMain.handle('show-notification', (e, { title, body }) => {
  const { Notification } = require('electron');
  if (Notification.isSupported()) {
    new Notification({ title, body }).show();
  }
});

// Get current public IP via system
ipcMain.handle('get-local-ip', () => getNetworkInterfaces());

// ── App events ──
app.whenReady().then(() => {
  createSplash();
  createWindow();

  // Register global shortcuts
  globalShortcut.register('F11', () => {
    if (mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
