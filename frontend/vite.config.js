import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const root = process.cwd();
  const env = loadEnv(mode, root, '');
  const target = 'http://localhost:' + (env.PORT || 3000);
  return {
    root: path.resolve(root, 'frontend'),
    envDir: root,
    plugins: [vue()],
    server: {
      port: 5173,
      proxy: { '/hr': target, '/uploads': target },
    },
  };
});
