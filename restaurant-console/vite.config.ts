import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    {
      name: 'dashboard-module-resolution',
      resolveId(source) {
        if (source === 'react-router') {
          return new URL('../node_modules/react-router/dist/development/index.mjs', import.meta.url).pathname;
        }
      },
    },
    react(),
  ],
  server: { fs: { allow: ['..'] } },
  resolve: {
    preserveSymlinks: true,
    alias: {
      tailwindcss: new URL('../node_modules/tailwindcss/index.css', import.meta.url).pathname,
      'react-router': new URL('../node_modules/react-router/dist/development/index.mjs', import.meta.url).pathname,
    },
  },
});
