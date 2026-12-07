import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  base: process.env.VITE_BASE_PATH || (command === 'serve' ? '/' : './'),
  plugins: [react()],
  server: {
    host: true,
    port: 5170,
    watch: {
      ignored: ['**/public/dados/**', '**/public/downloads/**']
    }
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'leaflet', 'react-leaflet', 'lucide-react', 'driver.js', 'react-router-dom']
  }
}))
