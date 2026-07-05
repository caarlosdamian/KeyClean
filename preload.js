const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("cleaning", {
  start: () => ipcRenderer.invoke("start-cleaning"),
  stop: () => ipcRenderer.invoke("stop-cleaning"),
});
