const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Database operations
  getAppData: () => ipcRenderer.invoke('get-app-data'),
  saveAppData: (state) => ipcRenderer.invoke('save-app-data', state),
  
  // Backup/Restore operations
  backupDatabase: (path) => ipcRenderer.invoke('backup-database', path),
  restoreDatabase: (path) => ipcRenderer.invoke('restore-database', path),
  
  // File dialogs
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
  showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),
});

// Also expose on window for backwards compatibility
contextBridge.exposeInMainWorld('ipcRenderer', {
  invoke: (channel, ...args) => {
    const validChannels = [
      'get-app-data',
      'save-app-data', 
      'backup-database',
      'restore-database',
      'show-save-dialog',
      'show-open-dialog'
    ];
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, ...args);
    }
    throw new Error(`Invalid channel: ${channel}`);
  }
});
