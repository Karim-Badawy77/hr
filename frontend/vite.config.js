import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';

export default defineConfig({
  root: path.resolve(process.cwd(), 'frontend'),
  envDir: path.resolve(process.cwd()),
  plugins: [vue()],
  server: { port: 5173 },
});
