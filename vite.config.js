import { defineConfig } from 'vite';
export default defineConfig({
  plugins: [],
  server: {
    host: '0.0.0.0',
    port: 5174,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 5174,
    strictPort: true,
  },
  esbuild: {
    jsx: 'automatic'
  }
});
