import { type PluginOption } from 'vite';
import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import checker from 'vite-plugin-checker';
import { visualizer } from 'rollup-plugin-visualizer';

const isAnalyze = process.env.ANALYZE === '1';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Dev-only: `pnpm build` already runs `tsc -b` before `vite build`.
    checker({ typescript: true, enableBuild: false }),
    ...(isAnalyze
      ? [
          visualizer({
            filename: 'build/stats.html',
            gzipSize: true,
            brotliSize: true,
          }) as PluginOption,
        ]
      : []),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    target: 'esnext',
    outDir: 'build',
    // Keep source maps useful for error reporting without exposing them publicly.
    sourcemap: 'hidden',
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'amplify', test: /node_modules\/(aws-amplify|@aws-amplify)/ },
            { name: 'data-fetch', test: /node_modules\/@tanstack\/react-query/ },
            { name: 'headlessui', test: /node_modules\/@headlessui/ },
            { name: 'icons', test: /node_modules\/lucide-react/ },
            { name: 'react-router', test: /node_modules\/react-router/ },
            {
              name: 'charts',
              test: /node_modules\/(recharts|d3-|victory-vendor|@reduxjs|react-redux|redux|immer|reselect|es-toolkit|decimal\.js-light|eventemitter3)/,
            },
            {
              name: 'react-vendor',
              test: /node_modules\/(react-dom|react\/|scheduler)/,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 3000,
    strictPort: true,
    open: true,
  },
  preview: {
    // Sign-in only works on the registered local origin, http://localhost:3000.
    port: 3000,
    strictPort: true,
  },
  test: {
    exclude: [...configDefaults.exclude, '**/.pnpm-store/**', '**/.worktrees/**'],
  },
  // Served at the site root: https://portal.ccgcm.dev/ when deployed, http://localhost:3000/ in
  // dev. Other portal apps live under their own paths on the same origin (e.g. /curation/). The
  // router reads this back via BASE_URL.
  base: '/',
});
