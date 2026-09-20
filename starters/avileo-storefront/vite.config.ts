import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tsconfigPaths(),
    tailwindcss(),
    tanstackStart({
      srcDirectory: 'app',
      server: {
        entry: './app/server.ts',
      },
    }),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // El bundle publicado del SDK importa builtins de Node (`crypto`,
      // `path`, `process`, `url`) desde su nanoid/utilería empaquetada; en el
      // navegador se redirigen a shims mínimos (patrón del storefront de
      // referencia). `crypto` además define el Buffer mínimo que usa nanoid.
      crypto: path.resolve(__dirname, './src/shims/crypto.ts'),
      path: path.resolve(__dirname, './src/shims/path.ts'),
      process: path.resolve(__dirname, './src/shims/process.ts'),
      url: path.resolve(__dirname, './src/shims/url.ts'),
    },
  },
});
