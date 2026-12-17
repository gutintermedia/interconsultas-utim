import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Se escribe en React; en producción usa Preact (misma API, ~10 veces más liviano).
export default defineConfig({
  base: '/interconsultas-utim/',
  plugins: [react()],
  resolve: {
    alias: {
      react: 'preact/compat',
      'react-dom/client': 'preact/compat/client',
      'react-dom': 'preact/compat',
      'react/jsx-runtime': 'preact/jsx-runtime',
    },
  },
})
