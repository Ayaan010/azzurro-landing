import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.BASE_PATH || '/', // GitHub Pages serves from /<repo>/ (set in .github/workflows/pages.yml)
  plugins: [react()],
  ssr: { noExternal: ['gsap', '@gsap/react'] },
  build: { target: 'es2020', cssCodeSplit: false },
});
