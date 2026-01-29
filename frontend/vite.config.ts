import { defineConfig, loadEnv } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

import { tanstackRouter } from '@tanstack/router-plugin/vite'
import { fileURLToPath, URL } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const envDir = mode === 'development' ? '../' : '.';
  const env = loadEnv(mode, envDir, '');

  return {
  assetsInclude: ['**/*.glb'],
  plugins: [
    basicSsl(),
    devtools(),
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    viteReact(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  envDir,
  define: {
    'import.meta.env.VITE_SAMPLE_RATE': JSON.stringify(env.SAMPLE_RATE),
  },
  server: {
    port: env.FRONTEND_PORT ? parseInt(env.FRONTEND_PORT) : 3000,
    proxy: {
      '/api': {
        target: env.BACKEND_HOST || 'http://localhost:4000',
        changeOrigin: true,
        ws: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ''),
      }
    }
  },
  esbuild: {
    drop: mode === 'production' ? ['console', 'debugger'] : [],
  }
}});
