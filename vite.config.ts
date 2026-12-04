import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: шлях на GitHub Pages (https://<user>.github.io/nmt-prep/)
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH ?? '/',
});
