import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 100000,
    lib: {
      entry: resolve(__dirname, 'src/gnvia.js'),
      name: 'Gnvia',
      fileName: () => 'gnvia.js',
      formats: ['iife'],
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        extend: true,
      },
    },
    minify: 'esbuild',
    sourcemap: false,
  },
  server: {
    port: 3000,
    open: '/demo.html',
  },
});
