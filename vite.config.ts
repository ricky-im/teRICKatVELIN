import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/teRICKatVELIN/' : '/',
  plugins: [react()],
  server: {
    host: true,
    port: 5173
  }
}));
