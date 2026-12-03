import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    test: {
      globals: true, // <-- Mantenemos tu configuración de pruebas intacta
      environment: 'jsdom',
      setupFiles: './src/setupTests.js',
    },
    define: {
      'typeof process': JSON.stringify('object'),
      'process.env.RESEND_API_KEY': JSON.stringify(env.RESEND_API_KEY),
      'process.env.RESEND_BASE_URL': JSON.stringify('/resend-api'),
    },
    server: {
      proxy: {
        '/resend-api': {
          target: 'https://api.resend.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/resend-api/, ''),
        },
      },
    },
  };
});