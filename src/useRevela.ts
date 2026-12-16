import { useEffect } from 'react'

/**
 * Las secciones `.revela` aparecen suavemente al llegar a ellas. `cuando` es lo
 * que, al cambiar, puede haber agregado secciones nuevas (el catálogo cargado).
 */
export function useRevela(cuando: unknown): void {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    document.documentElement.classList.add('con-revela')
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add('visible')
            obs.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    )
    document.querySelectorAll('.revela:not(.visible)').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [cuando])
}
