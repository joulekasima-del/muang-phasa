import { defineConfig } from 'vite';

// BASE_PATH is set by the GitHub Pages workflow (e.g. "/muang-phasa/").
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 2000 },
});
