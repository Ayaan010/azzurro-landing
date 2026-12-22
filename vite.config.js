import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The availability API has no CORS headers, so the browser must call it on the page's own origin.
// Dev and preview proxy it here; production needs the same rewrite on the host (see README and public/_redirects).
const proxy = { '/api/campaign': { target: 'https://www.azzurrohotels.com', changeOrigin: true } };

export default defineConfig({
  base: process.env.BASE_PATH || '/', // GitHub Pages serves from /<repo>/ (set in .github/workflows/pages.yml)
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
  ssr: { noExternal: ['gsap', '@gsap/react'] },
  build: { target: 'es2020', cssCodeSplit: false },
});
