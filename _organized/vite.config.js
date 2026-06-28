import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' — зібраний сайт працює з будь-якої папки/хостингу (GitHub Pages тощо).
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5174, strictPort: true, open: false },
});
