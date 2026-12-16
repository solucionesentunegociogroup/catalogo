import { Component, createRef, type ReactNode } from 'react'

const CURVA = 'cubic-bezier(0.22, 1, 0.36, 1)'

interface Antes {
  el: HTMLElement
  x: number
  y: number
  ancho: number
  alto: number
}

/**
 * La cuadrícula de equipos: al filtrar u ordenar, las tarjetas que siguen se
 * deslizan a su nuevo lugar y las que se van se desvanecen donde estaban.
 * Es una clase porque solo `getSnapshotBeforeUpdate` deja medir justo antes del
 * cambio. Cada hijo directo lleva `data-equipo`; `ids` es el orden actual.
 */
export class Reacomodo extends Component<{ ids: string; className: string; children: ReactNode }> {
  private cuadricula = createRef<HTMLDivElement>()
  private idas = createRef<HTMLDivElement>()

  private tarjetas(): HTMLElement[] {
    return [...(this.cuadricula.current?.children ?? [])] as HTMLElement[]
  }

  getSnapshotBeforeUpdate(previas: { ids: string }): Map<string, Antes> | null {
    const base = this.cuadricula.current
    if (previas.ids === this.props.ids || !base || !('animate' in base)) return null
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
    const b = base.getBoundingClientRect()
    const antes = new Map<string, Antes>()
    for (const el of this.tarjetas()) {
      const r = el.getBoundingClientRect()
      // Lo que no está en pantalla (ni cerca) no se anima.
      if (r.bottom < -200 || r.top > window.innerHeight + 200) continue
      antes.set(el.dataset.equipo!, {
        el,
        x: r.left - b.left,
        y: r.top - b.top,
        ancho: r.width,
        alto: r.height
      })
    }
    return antes
  }

  componentDidUpdate(
    previas: { ids: string },
    _s: unknown,
    antes: Map<string, Antes> | null
  ): void {
    if (!antes) return
    const estaban = new Set(previas.ids.split(','))
    for (const el of this.tarjetas()) {
      if (!estaban.has(el.dataset.equipo!)) continue
      // Al moverla de lugar el navegador repetiría su animación de entrada (parpadeaba).
      el.style.animation = 'none'
      const a = antes.get(el.dataset.equipo!)
      if (!a) {
        // Venía de fuera de la pantalla: aparece en su lugar, sin cruzar la página.
        el.animate(
          [
            { transform: 'translateY(24px)', opacity: 0.2 },
            { transform: 'none', opacity: 1 }
          ],
          {
            id: 'reacomodo',
            duration: 360,
            easing: CURVA
          }
        )
        continue
      }
      antes.delete(el.dataset.equipo!)
      el.getAnimations().forEach((an) => an.id === 'reacomodo' && an.cancel())
      const dx = a.x - el.offsetLeft
      const dy = a.y - el.offsetTop
      if (Math.abs(dx) < 2 && Math.abs(dy) < 6) continue
      // Si se va muy lejos no cruza toda la página: solo aparece en su lugar.
      const lejos = Math.abs(dy) > window.innerHeight
      const desde = lejos
        ? { transform: `translateY(${Math.sign(dy) * 40}px)`, opacity: 0.2 }
        : { transform: `translate(${dx}px, ${dy}px)`, opacity: 1 }
      el.animate([desde, { transform: 'none', opacity: 1 }], {
        id: 'reacomodo',
        duration: 480,
        easing: CURVA
      })
    }
    // Las que quedaron en `antes` ya no están: una copia se desvanece en su lugar.
    for (const { el, x, y, ancho, alto } of antes.values()) {
      const copia = el.cloneNode(true) as HTMLElement
      copia.classList.remove('entra', 'recien')
      copia.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${ancho}px;height:${alto}px`
      copia.inert = true
      this.idas.current?.append(copia)
      const fin = copia.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'scale(0.92)' }
        ],
        { duration: 220, easing: 'ease-out', fill: 'forwards' }
      )
      fin.onfinish = fin.oncancel = () => copia.remove()
    }
  }

  render(): ReactNode {
    return (
      <div className="relative">
        <div ref={this.cuadricula} className={`relative ${this.props.className}`}>
          {this.props.children}
        </div>
        <div ref={this.idas} aria-hidden className="pointer-events-none absolute inset-0" />
      </div>
    )
  }
}
