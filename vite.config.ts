import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import fs from 'node:fs';

function copyPortfolioDataPlugin(): Plugin {
  return {
    name: 'copy-portfolio-data',
    closeBundle() {
      const srcDir = path.resolve(__dirname, 'data');
      const outDir = path.resolve(__dirname, 'dist', 'data');
      if (!fs.existsSync(srcDir)) return;
      fs.mkdirSync(outDir, { recursive: true });
      for (const file of fs.readdirSync(srcDir)) {
        if (file.endsWith('.json')) {
          fs.copyFileSync(path.join(srcDir, file), path.join(outDir, file));
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const basePath = env.VITE_BASE_PATH || '/portfolio/';

  return {
    base: basePath,
    plugins: [react(), copyPortfolioDataPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@data': path.resolve(__dirname, 'data'),
      },
    },
    define: {
      __API_BASE_URL__: JSON.stringify(env.VITE_BACKEND_API_URL || '/api'),
    },
    server: {
      proxy: {
        '/api': {
          target: 'https://ipogy.org',
          changeOrigin: true,
          secure: true,
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
    },
  };
});
