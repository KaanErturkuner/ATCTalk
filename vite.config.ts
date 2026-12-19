import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// İçerik sürümü: ses dosyası adları değişmediği için tarayıcı eski mp3'leri önbellekten
// oynatmasın diye adreslere sürüm eklenir (metin ile ses uyumsuzluğunu önler).
const contentVersion = createHash('sha1')
  .update(readFileSync('data/clips.json'))
  .update(readFileSync('data/cases.json'))
  .digest('hex')
  .slice(0, 10);

export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE ?? '/',
  define: { __CONTENT_VERSION__: JSON.stringify(contentVersion) },
  build: { outDir: 'dist', sourcemap: false },
});
