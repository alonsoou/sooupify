import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// `npm run build:demo` builds the self-contained demo for GitHub Pages:
// the backend runs in the browser and the app is served under /<repo>/.
export default defineConfig(({ mode }) => {
  const demo = mode === 'demo';
  return {
    base: demo ? process.env.DEMO_BASE || '/sooupify/' : '/',
    define: demo ? { 'import.meta.env.VITE_DEMO': JSON.stringify('1') } : {},
    plugins: [
      react(),
      demo && {
        // GitHub Pages has no SPA fallback: serve the app for unknown paths too.
        name: 'spa-404',
        closeBundle() {
          const out = path.resolve('dist');
          fs.copyFileSync(path.join(out, 'index.html'), path.join(out, '404.html'));
          fs.writeFileSync(path.join(out, '.nojekyll'), '');
        },
      },
    ],
    server: {
      port: 5173,
      fs: { allow: ['..'] },
      proxy: { '/api': 'http://localhost:4000', '/uploads': 'http://localhost:4000' },
    },
  };
});
