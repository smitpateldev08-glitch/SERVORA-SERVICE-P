import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  // .env file se variables load karne ke liye
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(), 
      tailwindcss() 
    ],

    // Dependency optimization (lucide-react jaise bade packages ke liye)
    optimizeDeps: {
      exclude: ['lucide-react'] 
    },

    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
          // Agar backend URL se '/api' hatana ho toh niche wali line uncomment karein:
          // rewrite: (path) => path.replace(/^\/api/, '') 
        },
      },
    },

    build: {
      minify: 'terser',
      terserOptions: {
        compress: {
          // Production mode mein console aur debugger hata dega
          drop_console: mode === 'production',
          drop_debugger: mode === 'production',
        },
      },
      rollupOptions: {
        output: {
          // Dependencies ko separate 'vendor' file mein daal dega (caching ke liye best)
          manualChunks(id) {
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          }
        }
      }
    }
  };
});