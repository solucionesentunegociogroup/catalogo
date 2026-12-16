import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Al llegar desde la otra página del sitio, el navegador espera al programa antes
 * de pintar: así el cambio suave (`@view-transition`) ve la página ya dibujada.
 * Entrando directo no se espera nada, y sigue saliendo el letrero de «caído» si
 * el programa no carga.
 */
const pasoSuave: Plugin = {
  name: 'paso-suave',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html.replace(
        /<script type="module"[^>]* src="([^"]+)"><\/script>/,
        (original, src) =>
          `<script>if(document.referrer.indexOf(location.origin+'/')===0){var s=document.createElement('script');s.type='module';s.crossOrigin='';s.setAttribute('blocking','render');s.src='${src}';document.head.append(s)}</script>\n    ${original}`
      )
  }
}

// `base: './'`: el sitio funciona en cualquier carpeta (GitHub Pages, Netlify…).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), pasoSuave],
  // Dos páginas: el catálogo y /soporte/ (la que abre «SETN Soporte.exe»).
  build: { rollupOptions: { input: ['index.html', 'soporte/index.html'] } },
  test: {
    environment: 'jsdom',
    globals: true
  }
})
