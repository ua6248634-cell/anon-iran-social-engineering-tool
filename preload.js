const { contextBridge, ipcRenderer } = require('electron');

// Expose safe APIs to renderer (index.html)
contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimize: () => ipcRenderer.invoke('window-minimize'),
  maximize: () => ipcRenderer.invoke('window-maximize'),
  close: () => ipcRenderer.invoke('window-close'),
  isMaximized: () => ipcRenderer.invoke('window-is-maximized'),

  // Clipboard
  writeClipboard: (text) => ipcRenderer.invoke('clipboard-write', text),
  readClipboard: () => ipcRenderer.invoke('clipboard-read'),

  // System info
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  getLocalIP: () => ipcRenderer.invoke('get-local-ip'),

  // Network tools (native Node.js — faster & more accurate than browser fetch)
  dnsLookup: (hostname) => ipcRenderer.invoke('dns-lookup', hostname),
  tcpCheck: (host, port) => ipcRenderer.invoke('tcp-check', host, port),
  scanPorts: (host, ports) => ipcRenderer.invoke('scan-ports', host, ports),

  // Shell commands (allowlisted)
  execCommand: (cmd) => ipcRenderer.invoke('exec-command', cmd),

  // File system
  saveFile: (opts) => ipcRenderer.invoke('save-file', opts),
  openFile: (opts) => ipcRenderer.invoke('open-file', opts),

  // Misc
  openURL: (url) => ipcRenderer.invoke('open-url', url),
  showNotification: (opts) => ipcRenderer.invoke('show-notification', opts),

  // Listen to menu events
  onMenuEvent: (channel, callback) => ipcRenderer.on(channel, callback),

  // Platform info
  platform: process.platform,
  isElectron: true
});
