/**
 * La hoja del formulario se dobla a la mitad y sale volando. Se anima una copia
 * (con lo que el cliente escribió); la de verdad se esconde y luego regresa.
 * Termina cuando ya se puede abrir WhatsApp.
 */
export async function mandarHoja(hoja: HTMLElement): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('animate' in hoja)) return
  const r = hoja.getBoundingClientRect()
  const mitad = r.height / 2

  const copiar = (): HTMLElement => {
    const c = hoja.cloneNode(true) as HTMLElement
    c.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'))
    const escritos = hoja.querySelectorAll<HTMLInputElement>('input, textarea')
    c.querySelectorAll<HTMLInputElement>('input, textarea').forEach((e, i) => {
      e.value = escritos[i]!.value
    })
    c.style.cssText = `position:absolute;left:0;width:${r.width}px;height:${r.height}px;box-shadow:none;visibility:visible`
    return c
  }
  const parte = (abajo: boolean): HTMLElement => {
    const p = document.createElement('div')
    p.className = 'hoja-mitad'
    p.style.cssText = `top:${abajo ? mitad : 0}px;height:${mitad}px`
    const c = copiar()
    c.style.top = `${abajo ? -mitad : 0}px`
    p.append(c)
    return p
  }

  const vuelo = document.createElement('div')
  vuelo.className = 'hoja-en-vuelo'
  vuelo.setAttribute('aria-hidden', 'true')
  vuelo.inert = true
  vuelo.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;transform-origin:50% 25%`
  const abajo = parte(true)
  const reverso = document.createElement('div')
  reverso.className = 'hoja-reverso'
  reverso.style.cssText = `top:${mitad}px;height:${mitad}px`
  vuelo.append(parte(false), abajo, reverso)
  document.body.append(vuelo)
  hoja.style.visibility = 'hidden'

  try {
    // Se dobla: la mitad de abajo sube y se ve su reverso.
    const doblez: KeyframeAnimationOptions = {
      duration: 320,
      easing: 'cubic-bezier(0.5, 0, 0.3, 1)',
      fill: 'forwards'
    }
    abajo.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], doblez)
    await reverso.animate(
      [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }],
      doblez
    ).finished
    // Y sale hacia arriba a la derecha, haciéndose chica.
    const lejosX = window.innerWidth - r.left - r.width / 2 + 60
    const lejosY = -(r.top + r.height / 4) - 80
    await vuelo.animate(
      [
        { transform: 'none' },
        { transform: 'translate(-18px, 26px) scale(0.42) rotate(-9deg)', offset: 0.42 },
        { transform: `translate(${lejosX}px, ${lejosY}px) scale(0.12) rotate(16deg)` }
      ],
      { duration: 520, easing: 'cubic-bezier(0.5, 0, 0.6, 1)', fill: 'forwards' }
    ).finished
  } catch {
    /* animación cancelada: se sigue a WhatsApp igual */
  } finally {
    vuelo.remove()
    // La hoja regresa (al volver de WhatsApp debe estar ahí, con lo escrito).
    window.setTimeout(() => {
      hoja.style.visibility = ''
      hoja.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
    }, 500)
  }
}
