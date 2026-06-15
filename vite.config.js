import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Source lives under src/ (HTML, js/, css/).
  root: 'src',
  plugins: [tailwindcss()],
  build: {
    // Emit the build to dist/ at the project root (what the Jenkinsfile rsyncs).
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
        privacy: resolve(__dirname, 'src/privacy.html'),
      },
    },
  },
});
