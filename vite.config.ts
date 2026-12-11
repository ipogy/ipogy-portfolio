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

function getJstBuildStamp(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return `${pick('year')}${pick('month')}${pick('day')}${pick('hour')}${pick('minute')}`;
}

function appendCacheBustQueryPlugin(stamp: string): Plugin {
  return {
    name: 'append-cache-bust-query',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(
          /(\b(?:src|href))="((?!https?:\/\/)[^"?]+?\.(?:js|css|svg|png|ico))"/gi,
          `$1="$2?${stamp}"`
        );
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const basePath = env.VITE_BASE_PATH || '/portfolio/';
  const buildStamp = getJstBuildStamp();

  return {
    base: basePath,
    plugins: [react(), copyPortfolioDataPlugin(), appendCacheBustQueryPlugin(buildStamp)],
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
