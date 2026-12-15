'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('overlay', {
  onState: (fn) => ipcRenderer.on('state', (_, s) => fn(s)),
  onItem: (fn) => ipcRenderer.on('item', (_, r) => fn(r)),
  onToast: (fn) => ipcRenderer.on('toast', (_, t) => fn(t)),
  act: (a) => ipcRenderer.send('action', a),
  setupGet: () => ipcRenderer.invoke('setup:get'),
  setupPreview: (o) => ipcRenderer.invoke('setup:preview', o),
  setupSave: (o) => ipcRenderer.invoke('setup:save', o)
});
