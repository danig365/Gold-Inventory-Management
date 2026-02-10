const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { initializeDatabase, closeDatabase, getAllData, saveAllData, backupDatabase, restoreDatabase } = require('./database.js');

async function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "Haroon Gold Smith Ledger",
    backgroundColor: '#f9fafb',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      spellcheck: true,
      enableRemoteModule: false,
      sandbox: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // Load the app
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  
  // Open dev tools in development
  if (isDev) {
    win.webContents.openDevTools();
  }
  
  if (isDev) {
    // Development: load from Vite dev server
    // The port is determined by Vite - check if it's set in the compiled main.js or use fallback
    // Try multiple common dev server ports
    const ports = [3000, 3001, 5173];
    let loaded = false;
    
    for (const port of ports) {
      try {
        const url = `http://localhost:${port}/`;
        await win.loadURL(url);
        console.log(`Loaded from dev server on port ${port}`);
        loaded = true;
        break;
      } catch (error) {
        // Try next port
        if (port === ports[ports.length - 1]) {
          // Last port failed, try file
          const filePath = path.join(__dirname, '.vite', 'renderer', 'main_window', 'index.html');
          console.log(`Dev server not available, loading from file: ${filePath}`);
          await win.loadFile(filePath);
        }
      }
    }
  } else {
    // Production: load from bundled files
    // In production, __dirname is .vite/build, so we need to go up to find renderer
    const filePath = path.join(__dirname, '..', 'renderer', 'main_window', 'index.html');
    console.log('Production mode - loading from:', filePath);
    await win.loadFile(filePath);
  }
  
  return win;
}

// Setup IPC handlers for database operations
function setupIpcHandlers() {
  // Handle getting app data
  ipcMain.handle('get-app-data', async () => {
    try {
      return getAllData();
    } catch (error) {
      console.error('Error getting app data:', error);
      return null;
    }
  });

  // Handle saving app data
  ipcMain.handle('save-app-data', async (event, state) => {
    try {
      saveAllData(state);
      return { success: true };
    } catch (error) {
      console.error('Error saving app data:', error);
      return { success: false, error: error.message };
    }
  });

  // Handle creating backup
  ipcMain.handle('backup-database', async (event, backupPath) => {
    try {
      backupDatabase(backupPath);
      return { success: true };
    } catch (error) {
      console.error('Error backing up database:', error);
      return { success: false, error: error.message };
    }
  });

  // Handle restoring from backup
  ipcMain.handle('restore-database', async (event, backupPath) => {
    try {
      restoreDatabase(backupPath);
      return { success: true };
    } catch (error) {
      console.error('Error restoring database:', error);
      return { success: false, error: error.message };
    }
  });

  // Handle save dialog for backup
  ipcMain.handle('show-save-dialog', async (event, options) => {
    try {
      const result = await dialog.showSaveDialog({
        title: options.title || 'Save File',
        defaultPath: options.defaultPath,
        filters: options.filters || [{ name: 'All Files', extensions: ['*'] }]
      });
      return result;
    } catch (error) {
      console.error('Error showing save dialog:', error);
      return { canceled: true };
    }
  });

  // Handle open dialog for restore
  ipcMain.handle('show-open-dialog', async (event, options) => {
    try {
      const result = await dialog.showOpenDialog({
        title: options.title || 'Open File',
        filters: options.filters || [{ name: 'All Files', extensions: ['*'] }],
        properties: options.properties || ['openFile']
      });
      return result;
    } catch (error) {
      console.error('Error showing open dialog:', error);
      return { canceled: true, filePaths: [] };
    }
  });

  console.log('IPC handlers initialized');
}

app.whenReady().then(async () => {
  // Initialize database
  try {
    initializeDatabase();
    console.log('Database initialized successfully');
  } catch (error) {
    console.warn('Database initialization failed:', error.message);
  }
  
  // Setup IPC handlers for database operations
  setupIpcHandlers();
  
  try {
    await createWindow();
  } catch (error) {
    console.error('Failed to create window:', error);
  }

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      try {
        await createWindow();
      } catch (error) {
        console.error('Failed to create window on activate:', error);
      }
    }
  });
});

app.on('window-all-closed', () => {
  // Close database before quitting
  closeDatabase();
  
  if (process.platform !== 'darwin') {
    app.quit();
  }
});