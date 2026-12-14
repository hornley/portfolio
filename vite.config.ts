import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    host: true,
    allowedHosts: true,
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three';
          if (
            ['@react-three/fiber', '@react-three/drei', 'maath'].some((dependency) =>
              id.includes(`/node_modules/${dependency}/`),
            )
          ) {
            return 'r3f';
          }
        },
      },
    },
  },
});
