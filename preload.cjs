const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('bridge', { invoke: (action) => ipcRenderer.invoke('bridge:invoke', action) })
