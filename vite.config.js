import fs from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Only prune framework rules whose every selector requires an unused
// leading class. Keep pseudo-selectors, element rules and custom CSS intact.
function pruneFrameworkCss() {
  const sources = ['index.html', ...fs.readdirSync('src', { recursive: true })
    .filter((file) => /\.jsx?$/.test(file))
    .map((file) => `src/${file}`)];
  const tokens = new Set(sources.flatMap((file) => fs.readFileSync(file, 'utf8').match(/[\w-]+/g) ?? []));

  return {
    postcssPlugin: 'prune-framework-css',
    Once(root) {
      const file = root.source.input.file;
      if (!file?.endsWith('/bootstrap/dist/css/bootstrap.css') &&
          !file?.endsWith('/@fortawesome/fontawesome-free/css/all.css')) return;
      root.walkRules((rule) => {
        const unused = rule.selectors.every((selector) => {
          const match = selector.match(/^\.([\w-]+)(?=[\s.:>+~#\[]|$)/);
          return match && !tokens.has(match[1]);
        });
        if (unused) rule.remove();
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  css: command === 'build' ? { postcss: { plugins: [pruneFrameworkCss()] } } : undefined,
  plugins: [react()],
  build: {
    outDir: 'dist',
    manifest: 'manifest.json',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 10000,
  },
  server: {
    // `npm run dev` serves the UI; run `npm run build && npm start` in another terminal for the API.
    proxy: { '/api': 'http://localhost:3000' },
  },
}));
