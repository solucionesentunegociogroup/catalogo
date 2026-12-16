/**
 * La foto del equipo crece desde su tarjeta hasta la ficha y, al cerrar, regresa.
 * Es una copia de la foto que se mueve encima de todo; las de verdad se esconden
 * mientras tanto. Si algo no se puede medir, simplemente no hay vuelo.
 */
const MS = 440
const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)'

let terminar: (() => void) | null = null

const quieto = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** La foto que se está viendo dentro de `caja` (en la galería, la que está al centro). */
function fotoDe(caja: HTMLElement): HTMLImageElement | null {
  const c = caja.getBoundingClientRect()
  const centro = c.left + c.width / 2
  return (
    [...caja.querySelectorAll('img')].find((img) => {
      const r = img.getBoundingClientRect()
      return img.naturalWidth > 0 && r.left <= centro && r.right >= centro
    }) ?? null
  )
}

/** ¿Se ve en la pantalla (y dentro de su carrusel)? */
function aLaVista(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect()
  const centro = r.left + r.width / 2
  const marco = el.parentElement?.getBoundingClientRect()
  return (
    r.width > 0 &&
    r.bottom > 60 &&
    r.top < window.innerHeight - 20 &&
    centro > Math.max(0, marco?.left ?? 0) &&
    centro < Math.min(window.innerWidth, marco?.right ?? window.innerWidth)
  )
}

function volar(desde: HTMLElement, hasta: HTMLElement, esconder: HTMLElement[]): boolean {
  terminar?.()
  // Si la grande de la ficha aún no baja, sirve la de la tarjeta.
  const foto = fotoDe(desde) ?? fotoDe(hasta)
  const a = desde.getBoundingClientRect()
  const b = hasta.getBoundingClientRect()
  if (quieto() || !foto || !a.width || !b.width || !('animate' in foto)) return false

  const copia = document.createElement('img')
  copia.src = foto.currentSrc || foto.src
  copia.alt = ''
  copia.setAttribute('aria-hidden', 'true')
  copia.className = 'foto-en-vuelo'
  document.body.append(copia)
  esconder.forEach((e) => (e.style.visibility = 'hidden'))

  const caja = (r: DOMRect, radio: string): Keyframe => ({
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    borderRadius: radio
  })
  const vuelo = copia.animate([caja(a, '16px'), caja(b, '16px')], {
    duration: MS,
    easing: CURVA,
    fill: 'forwards'
  })
  const fin = (): void => {
    if (terminar !== fin) return
    terminar = null
    esconder.forEach((e) => (e.style.visibility = ''))
    copia.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' })
    window.setTimeout(() => copia.remove(), 130)
  }
  terminar = fin
  vuelo.onfinish = fin
  vuelo.oncancel = fin
  return true
}

/** La caja de la foto (tarjeta o carrusel) a la que pertenece lo que se tocó. */
export function origenDe(tocado: Element): HTMLElement | null {
  return (
    tocado.closest<HTMLElement>('[data-foto]') ??
    tocado.closest('article')?.querySelector<HTMLElement>('[data-foto]') ??
    null
  )
}

const fichaFoto = (): HTMLElement | null => document.querySelector('[data-foto-ficha]')

/** Al abrir la ficha (ya dibujada). */
export function volarAFicha(id: string, origen: HTMLElement | null): void {
  const ficha = fichaFoto()
  if (ficha && origen?.isConnected && origen.dataset.foto === id)
    volar(origen, ficha, [ficha, origen])
}

/** Justo antes de cerrar la ficha (todavía dibujada). */
export function volarATarjeta(id: string, origen: HTMLElement | null): void {
  const ficha = fichaFoto()
  if (!ficha || !origen?.isConnected || origen.dataset.foto !== id || !aLaVista(origen)) return
  // Si ya se bajó en la ficha y la foto no se ve, no tiene de dónde salir.
  if (ficha.getBoundingClientRect().bottom < 80) return
  volar(ficha, origen, [origen])
}
