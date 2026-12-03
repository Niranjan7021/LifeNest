import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The proxy sends /api/* to Flask, so the login cookie works without CORS headaches.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': { target: 'http://127.0.0.1:5000', changeOrigin: false } }
  }
});
