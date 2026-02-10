import { defineConfig } from 'vite';
import path from 'path';
import fs from 'fs';

// Main process build configuration
export default defineConfig({
  build: {
    outDir: '.vite/build',
    rollupOptions: {
      external: [
        'electron',
        'better-sqlite3',
        /^node:/,
      ],
    },
  },
  plugins: [
    {
      name: 'copy-main-process-files',
      writeBundle() {
        // Copy database.js to build directory after bundling
        const databaseSrc = path.resolve(__dirname, 'database.js');
        const databaseDest = path.resolve(__dirname, '.vite/build/database.js');
        if (fs.existsSync(databaseSrc)) {
          fs.copyFileSync(databaseSrc, databaseDest);
          console.log('Copied database.js to build directory');
        }
        
        // Copy preload.js to build directory
        const preloadSrc = path.resolve(__dirname, 'preload.js');
        const preloadDest = path.resolve(__dirname, '.vite/build/preload.js');
        if (fs.existsSync(preloadSrc)) {
          fs.copyFileSync(preloadSrc, preloadDest);
          console.log('Copied preload.js to build directory');
        }
      }
    }
  ],
  resolve: {
    alias: {
      './database.js': path.resolve(__dirname, 'database.js'),
    }
  }
});
