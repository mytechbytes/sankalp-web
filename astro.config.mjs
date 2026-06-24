// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Fully static site — no adapter, no server functions.
  // Output (the default) is prerendered HTML emitted straight to dist/.

  // `format: 'file'` keeps the output flat: dist/index.html, dist/privacy.html
  // (so /privacy.html keeps working and all HTML lands directly in dist/).
  build: {
    format: 'file',
  },

  // Tailwind v4 is wired through its Vite plugin (no separate config file).
  vite: {
    plugins: [tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          // Emit the compiled stylesheet as css/style.css (the scripts are
          // served as static files from public/js/, so no JS bundles here).
          assetFileNames: (info) => {
            const name = info.names?.[0] ?? info.name ?? '';
            return name.endsWith('.css') ? 'css/style[extname]' : 'assets/[name][extname]';
          },
        },
      },
    },
  },
});
