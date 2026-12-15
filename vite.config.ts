import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `base: './'`: el sitio funciona en cualquier carpeta (GitHub Pages, Netlify…).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // Dos páginas: el catálogo y /soporte/ (la que abre «Soporte Tecnico.exe»).
  build: { rollupOptions: { input: ['index.html', 'soporte/index.html'] } },
  test: {
    environment: 'jsdom',
    globals: true
  }
})
