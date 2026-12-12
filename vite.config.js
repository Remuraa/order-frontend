import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// O proxy repassa /api para o order-service, então o navegador vê tudo
// na mesma origem e não é preciso configurar CORS no Spring.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8081',
    },
  },
})
