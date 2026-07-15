/// <reference types="vitest" />
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      headers: {
        'Cross-Origin-Opener-Policy': 'unsafe-none',
        'Cross-Origin-Embedder-Policy': 'unsafe-none',
      },
    },
    plugins: [react()],
    define: {
      'process.env.API_KEY':        JSON.stringify(env.VITE_GEMINI_API_KEY || env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.VITE_GEMINI_API_KEY || env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        '@app':        path.resolve(__dirname, 'src/app'),
        '@pages':      path.resolve(__dirname, 'src/pages'),
        '@widgets':    path.resolve(__dirname, 'src/widgets'),
        '@features':   path.resolve(__dirname, 'src/features'),
        '@entities':   path.resolve(__dirname, 'src/entities'),
        '@shared':     path.resolve(__dirname, 'src/shared'),
        '@components': path.resolve(__dirname, 'src/components'),
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/shared/lib/testSetup.ts',
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
    },
  };
});
