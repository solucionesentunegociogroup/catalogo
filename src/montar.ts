import type { ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

/**
 * Dibuja la página de inmediato (sin esperar al siguiente turno): al pasar entre
 * el catálogo y soporte, el navegador ya encuentra el logo en su lugar y puede
 * hacer el cambio suave (ver `pasoSuave` en vite.config.ts).
 */
export function montar(pagina: ReactNode): void {
  const dibujar = (): void => {
    const raiz = createRoot(document.getElementById('root')!)
    flushSync(() => raiz.render(pagina))
  }
  if (document.getElementById('root')) dibujar()
  else document.addEventListener('DOMContentLoaded', dibujar, { once: true })
}
