import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  css: {
    postcss: './postcss.config.js',
  },
  build: {
    outDir: '.vite/renderer/main_window',
    rollupOptions: {
      input: {
        main: 'index.html',
      },
    },
  },
  server: {
    port: 3000,
  },
});