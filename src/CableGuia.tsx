import { useEffect, useRef } from 'react'

/**
 * El mouse del logotipo baja por la orilla conforme se avanza en la página, con
 * su cable detrás, hasta llegar al botón de WhatsApp (`destino`) y darle clic.
 * Es un adorno: no estorba a los toques y no sale si se pidió menos movimiento.
 * Su contenedor debe ser `relative`.
 */
export function CableGuia({
  destino,
  lado,
  orilla,
  cuando
}: {
  /** Selector del botón al que llega. */
  destino: string
  lado: 'izquierda' | 'derecha'
  /** Ancho máximo del contenido, para ir pegado a él en pantallas anchas. */
  orilla: string
  /** Al cambiar (llegó el catálogo), se vuelve a medir. */
  cuando: unknown
}) {
  const raiz = useRef<HTMLDivElement | null>(null)
  const cable = useRef<HTMLDivElement | null>(null)
  const mouse = useRef<HTMLDivElement | null>(null)
  const gancho = useRef<SVGSVGElement | null>(null)
  const curva = useRef<SVGPathElement[]>([])

  useEffect(() => {
    const el = raiz.current
    const contenedor = el?.parentElement
    if (!el || !contenedor || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cuadro = 0
    let llego = false
    let boton: HTMLElement | null = null

    const medir = (): void => {
      cuadro = 0
      boton = document.querySelector<HTMLElement>(destino)
      el.style.display = boton ? '' : 'none'
      if (!boton || !cable.current || !mouse.current || !gancho.current) return
      const base = el.getBoundingClientRect()
      const b = boton.getBoundingClientRect()
      const meta = b.top + b.height / 2 - base.top - 34
      // La punta va un poco abajo de la mitad de la pantalla; al final de la página siempre llega.
      const falta = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
      const punta = falta < 4 ? meta : Math.min(meta, window.innerHeight * 0.58 - base.top)
      const y = Math.max(0, punta)
      const dx = lado === 'izquierda' ? b.left - base.left - 12 : b.right - base.right + 12
      cable.current.style.height = `${Math.max(0, meta)}px`
      cable.current.style.clipPath = `inset(0 0 ${Math.max(0, meta - y)}px 0)`
      const ya = punta >= meta
      mouse.current.style.transform = ya
        ? `translate(${dx}px, ${meta + 20}px)`
        : `translate(0, ${y}px)`
      gancho.current.style.top = `${meta}px`
      const d = `M0 0 C 0 22 ${dx} -4 ${dx} 22`
      curva.current.forEach((c) => c.setAttribute('d', d))
      if (ya !== llego) {
        llego = ya
        el.classList.toggle('llego', ya)
        boton.classList.toggle('conectado', ya)
      }
    }
    const pedir = (): void => {
      if (!cuadro) cuadro = requestAnimationFrame(medir)
    }
    medir()
    const tam = new ResizeObserver(pedir)
    tam.observe(contenedor)
    window.addEventListener('scroll', pedir, { passive: true })
    window.addEventListener('resize', pedir)
    contenedor.addEventListener('transitionend', pedir)
    return () => {
      cancelAnimationFrame(cuadro)
      tam.disconnect()
      window.removeEventListener('scroll', pedir)
      window.removeEventListener('resize', pedir)
      contenedor.removeEventListener('transitionend', pedir)
      boton?.classList.remove('conectado')
    }
  }, [destino, lado, cuando])

  const margen = `max(0px, (100% - ${orilla}) / 2)`
  return (
    <div
      ref={raiz}
      aria-hidden
      className="cable-guia"
      style={{ display: 'none', [lado === 'izquierda' ? 'left' : 'right']: margen }}
    >
      <div ref={cable} className="cable-guia-hilo" />
      <svg ref={gancho} className="cable-guia-gancho" width="1" height="1" fill="none">
        {[0, 1].map((i) => (
          <path
            key={i}
            ref={(p) => {
              if (p) curva.current[i] = p
            }}
            pathLength={1}
            stroke={i ? '#8db4d3' : '#0f2236'}
            strokeWidth={i ? 2.5 : 5}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <div ref={mouse} className="cable-guia-mouse">
        <svg viewBox="0 0 16 26" width="16" height="26" fill="none">
          <rect
            x="1.25"
            y="1.25"
            width="13.5"
            height="23.5"
            rx="6.75"
            fill="#fff"
            stroke="#17324d"
            strokeWidth="2.5"
          />
          <path d="M2 11 H14" stroke="#17324d" strokeWidth="1.8" />
          <rect x="6" y="4" width="4" height="6" rx="2" fill="#e87524" />
        </svg>
      </div>
    </div>
  )
}
