import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': import.meta.dirname + '/src' },
    },
    // amazon-cognito-identity-js dùng `global` (Node) — polyfill cho trình duyệt
    define: {
      global: 'globalThis',
    },
    server: {
      port: 5173,
      proxy: env['VITE_DEV_API_TARGET']
        ? {
            '/api': {
              target: env['VITE_DEV_API_TARGET'],
              changeOrigin: true,
              rewrite: (path) => path,
            },
          }
        : undefined,
    },
  }
})
