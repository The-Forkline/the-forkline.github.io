import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      // Spring Boot Core Auth & Project APIs
      '/api/auth': {
        target: 'http://localhost:8088',
        changeOrigin: true
      },
      '/api/projects': {
        target: 'http://localhost:8088',
        changeOrigin: true
      },
      // Gateway Blue/Green, Jenkins, AI, and Git File APIs
      '/api/gateway': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/api/jenkins': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/api/ai': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/api/github': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/api/platform': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/proxy/nagios': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/preview': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  }
});
