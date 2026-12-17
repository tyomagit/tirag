import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root,
  base: './',
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: resolve(root, '..'),
    emptyOutDir: false,
    assetsDir: 'react-assets',
    rollupOptions: {
      input: {
        account: resolve(root, 'account.html'),
        favorites: resolve(root, 'favorites.html')
      }
    }
  }
});
