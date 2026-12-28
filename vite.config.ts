import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

// Aset maskot dirujuk sebagai ./assets/nawakai/... dari index.html.
// Folder assets/ bukan publicDir Vite, jadi salin eksplisit ke
// dist/assets agar web produksi tidak menjawab gambar dengan fallback SPA.
const copyWargaKitaAssets = {
  name: 'copy-wargakita-assets',
  closeBundle() {
    const src = path.resolve(import.meta.dirname, 'assets');
    const dest = path.resolve(import.meta.dirname, 'dist/assets');
    if (fs.existsSync(src)) fs.cpSync(src, dest, {recursive: true});
  },
};

export default defineConfig(() => {
  return {
    plugins: [copyWargaKitaAssets],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
