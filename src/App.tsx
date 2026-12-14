import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Cpu,
  CreditCard,
  Gamepad2,
  HardDrive,
  type LucideIcon,
  MemoryStick,
  MonitorPlay,
  Palette,
  Sparkles,
  Tag,
  Barcode,
  MessageCircle,
  MousePointerClick,
  Search,
  Share2,
  ShieldCheck,
  Store,
  Wrench,
  X
} from 'lucide-react'
import { useCatalogo } from './useCatalogo'
import {
  conteo,
  cumpleAtajo,
  destacados,
  dinero,
  fotosDe,
  precioDesde,
  especificaciones,
  filtrar,
  filtrosVacios,
  mensajeProducto,
  nombreProducto,
  numeroWhatsApp,
  paginar,
  urlWhatsApp,
  type Atajo,
  type Filtros,
  type Orden,
  type Producto
} from './logica'
import {
  Carrusel,
  Etiqueta,
  etiquetasFoto,
  GaleriaProducto,
  iconoServicio,
  Paginacion,
  Precio,
  TarjetaProducto,
  iconoDe
} from './componentes'

const LEMA = '¡Nuestro orgullo es tu confianza!'

const ATAJOS: Record<Atajo, { texto: string; icono: LucideIcon }> = {
  nuevos: { texto: 'Recién llegados', icono: Sparkles },
  rebajas: { texto: 'Rebajados', icono: Tag },
  gamer: { texto: 'Gamer', icono: Gamepad2 },
  ram16: { texto: '16 GB o más', icono: MemoryStick }
}

/** Ícono de cada característica en la ficha. */
const ICONO_SPEC: Record<string, LucideIcon> = {
  Procesador: Cpu,
  'Memoria RAM': MemoryStick,
  Almacenamiento: HardDrive,
  'Tarjeta gráfica': MonitorPlay,
  Color: Palette,
  Condición: BadgeCheck,
  Código: Barcode
}

/**
 * El link de un equipo. En el sitio publicado es `p/<id>/`: una página con la foto
 * y el precio para la vista previa de WhatsApp/Facebook, que abre la ficha
 * (ver scripts/fichas.mjs). En desarrollo y en la demostración, la ficha directo.
 */
function enlaceDe(p: Producto): string {
  const carpeta = location.pathname.replace(/[^/]*$/, '')
  const id = encodeURIComponent(p.id)
  const demo = new URLSearchParams(location.search).has('demo')
  return import.meta.env.PROD && !demo
    ? `${location.origin}${carpeta}p/${id}/`
    : `${location.origin}${location.pathname}${location.search}#/p/${id}`
}

function hace(fecha: Date | null, ahora: number): string {
  if (!fecha) return ''
  const s = Math.max(0, Math.round((ahora - fecha.getTime()) / 1000))
  return s < 5 ? 'ahora' : s < 60 ? `hace ${s} s` : `hace ${Math.round(s / 60)} min`
}

export default function App() {
  const { catalogo, error, revisado, nuevos } = useCatalogo()
  const [filtros, setFiltros] = useState<Filtros>(filtrosVacios)
  const [abiertoId, setAbiertoId] = useState<string | null>(() => idDelHash())
  // Si la ficha se abrió aquí, cerrarla es «regresar» (el botón atrás del celular también la cierra).
  const abiertaAqui = useRef(false)
  const [ahora, setAhora] = useState(() => Date.now())
  const [pagina, setPagina] = useState(1)

  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 5000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    const alCambiar = (): void => {
      const id = idDelHash()
      if (!id) abiertaAqui.current = false
      setAbiertoId(id)
    }
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])
  useEffect(() => {
    // Ya no hay cotización: se borra la lista que hubiera quedado guardada.
    try {
      localStorage.removeItem('catalogo.cotizacion')
    } catch {
      /* sin almacenamiento */
    }
  }, [])
  // Modo oscuro automático (solo el catálogo público, no el administrador).
  useEffect(() => {
    document.documentElement.classList.add('catalogo')
    return () => document.documentElement.classList.remove('catalogo')
  }, [])
  // Las secciones de abajo aparecen suavemente al llegar a ellas.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const html = document.documentElement
    html.classList.add('con-revela')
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
  }, [catalogo])
  useEffect(() => {
    if (catalogo) document.title = `Catálogo · ${catalogo.negocio.nombre}`
  }, [catalogo])

  const productos = catalogo?.productos ?? []
  const visibles = useMemo(() => filtrar(productos, filtros), [productos, filtros])
  // De 50 en 50; si con la actualización en vivo ya no existe la página, va a la última.
  const pag = paginar(visibles, pagina)
  const categorias = useMemo(() => conteo(productos, 'categoria'), [productos])
  const condiciones = useMemo(() => conteo(productos, 'condicion'), [productos])
  const marcas = useMemo(() => conteo(productos, 'marca'), [productos])
  // Si todos los equipos son de la misma condición («Usado»), la etiqueta no ayuda a
  // distinguir: se ocultan en las tarjetas mientras sean iguales para todos.
  const condicionUnica = condiciones.length === 1 ? condiciones[0]![0] : null
  const abierto = productos.find((p) => p.id === abiertoId) ?? null
  const estrellas = useMemo(() => destacados(productos, 5), [productos])
  // Atajos que sí tienen equipos (no se ofrece «Gamer» si no hay ninguno).
  const atajos = useMemo(
    () =>
      (Object.keys(ATAJOS) as Atajo[])
        .map((a): [Atajo, number] => [a, productos.filter((p) => cumpleAtajo(p, a)).length])
        .filter(([, n]) => n > 0),
    [productos]
  )
  const desde = useMemo(() => precioDesde(productos), [productos])
  // Demostración (?demo): datos de ejemplo; los botones de WhatsApp se ven pero no envían nada.
  const demo = useMemo(() => new URLSearchParams(location.search).has('demo'), [])
  const [avisoDemo, setAvisoDemo] = useState(false)
  const numero = demo ? 'demo' : numeroWhatsApp(catalogo?.negocio.telefono ?? '')
  const wa = (mensaje: string): string =>
    demo ? '#demo-whatsapp' : urlWhatsApp(numero, mensaje)
  /** Link de WhatsApp para pedir un equipo (null si el negocio no tiene teléfono). */
  const pedir = (p: Producto): string | null =>
    numero ? wa(mensajeProducto(p, enlaceDe(p))) : null

  // Con el historial (no `location.hash = ''`, que regresa la página hasta arriba):
  // al cerrar la ficha te quedas donde estabas.
  function abrir(p: Producto | null): void {
    const y = window.scrollY
    if (p) {
      history.pushState(null, '', `#/p/${encodeURIComponent(p.id)}`)
      abiertaAqui.current = true
      setAbiertoId(p.id)
    } else if (abiertaAqui.current) {
      abiertaAqui.current = false
      history.back()
      return
    } else {
      // Llegó con el link de un producto: se quita el link sin moverse.
      history.replaceState(null, '', `${location.pathname}${location.search}`)
      setAbiertoId(null)
    }
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }))
  }

  async function compartir(p: Producto): Promise<void> {
    const datos = { title: nombreProducto(p), text: mensajeProducto(p, ''), url: enlaceDe(p) }
    if (navigator.share) await navigator.share(datos).catch(() => undefined)
    else await navigator.clipboard?.writeText(enlaceDe(p))
  }

  // Con la ficha abierta, la página de atrás no se mueve: si no, al
  // deslizar el dedo se desplazaba debajo y (en celular) la barra del navegador
  // aparecía/desaparecía y la ventana brincaba, sin dejar atinarle a la X.
  const hayVentana = Boolean(abierto)
  useEffect(() => {
    if (!hayVentana) return
    const html = document.documentElement
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = ''
    }
  }, [hayVentana])

  // Esc cierra la ficha.
  const cerrarConEsc = useRef<() => void>(() => undefined)
  cerrarConEsc.current = () => {
    if (abiertoId) abrir(null)
  }
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') cerrarConEsc.current()
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [])

  // Al buscar o filtrar se empieza en la primera página.
  const cambiar = <K extends keyof Filtros>(k: K, v: Filtros[K]): void => {
    setFiltros((f) => ({ ...f, [k]: v }))
    setPagina(1)
  }

  // Al escribir en la búsqueda, si la lista está abajo (en celular queda tras la
  // portada), se baja a los resultados para que se vea que sí buscó.
  function buscar(texto: string): void {
    cambiar('texto', texto)
    requestAnimationFrame(() => {
      const lista = document.getElementById('productos')
      if (!lista) return
      const encabezado = document.querySelector('header')?.getBoundingClientRect().height ?? 0
      const arriba = lista.getBoundingClientRect().top
      if (arriba > window.innerHeight * 0.6 || arriba < encabezado - 4) {
        window.scrollTo({ top: Math.max(0, arriba + window.scrollY - encabezado - 8) })
      }
    })
  }

  // Al cambiar de página se sube al inicio de la lista DESPUÉS de dibujar la
  // nueva (antes de dibujar, el navegador cancelaba el desplazamiento o lo
  // regresaba para dejar a la vista el botón tocado, y quedaba hasta abajo).
  const subirAlCambiar = useRef(false)
  function irAPagina(n: number): void {
    subirAlCambiar.current = true
    ;(document.activeElement as HTMLElement | null)?.blur()
    setPagina(n)
  }
  useLayoutEffect(() => {
    if (!subirAlCambiar.current) return
    subirAlCambiar.current = false
    const inicio = document.getElementById('inicio-lista')
    if (!inicio) return
    const encabezado = document.querySelector('header')?.getBoundingClientRect().height ?? 0
    const destino = inicio.getBoundingClientRect().top + window.scrollY - encabezado - 12
    window.scrollTo({ top: Math.max(0, destino), behavior: 'instant' })
  }, [pag.pagina])

  function alClic(e: React.MouseEvent): void {
    if (!demo) return
    if ((e.target as HTMLElement).closest('a[href="#demo-whatsapp"]')) {
      e.preventDefault()
      setAvisoDemo(true)
      window.setTimeout(() => setAvisoDemo(false), 3500)
    }
  }

  return (
    <div className="min-h-screen" onClickCapture={alClic}>
      {demo && (
        <div className="bg-naranja px-4 py-2 text-center text-sm font-semibold text-white">
          Demostración con equipos e imágenes de ejemplo · no es inventario real
        </div>
      )}
      {avisoDemo && (
        <div
          role="status"
          className="vidrio-fuerte aparece fixed bottom-24 left-1/2 z-[60] w-[min(92vw,26rem)] -translate-x-1/2 rounded-2xl px-4 py-3 text-center text-sm font-semibold"
        >
          En la demostración no se envía nada. Con tu número en Configuración, este botón abre
          WhatsApp con el mensaje listo.
        </div>
      )}
      {/* Encabezado */}
      <header className="vidrio-barra sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <a href="#" onClick={() => abrir(null)} className="shrink-0">
            <picture>
              <source srcSet="./logo-oscuro.png" media="(prefers-color-scheme: dark)" />
              <img
                src="./logo.png"
                alt={catalogo?.negocio.nombre ?? 'Soluciones en tu Negocio'}
                className="h-9 w-auto sm:h-11"
              />
            </picture>
          </a>
          <label className="relative ml-auto hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={filtros.texto}
              onChange={(e) => buscar(e.target.value)}
              placeholder="Buscar: laptop i5, 16 GB, iPhone…"
              aria-label="Buscar productos"
              className="w-full rounded-full border border-white/80 bg-white/60 py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-acero focus:ring-2 focus:ring-acero/25"
            />
          </label>
        </div>
        <div className="px-4 pb-3 md:hidden">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={filtros.texto}
              onChange={(e) => buscar(e.target.value)}
              placeholder="Buscar productos"
              aria-label="Buscar productos"
              className="w-full rounded-full border border-white/80 bg-white/60 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-acero"
            />
          </label>
        </div>
      </header>

      {/* Portada: el mensaje a la izquierda y equipos reales del inventario a la derecha. */}
      <section className="relative overflow-hidden bg-gradient-to-br from-marino-profundo via-marino to-acero text-white">
        <div className="cuadricula absolute inset-0 opacity-60" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-naranja/25 blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-acero-claro/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-16 grid-cols-1 md:grid-cols-[1.05fr_1fr]">
          <div className="min-w-0">
            <h1 className="max-w-2xl font-display text-[2.1rem] font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              Tecnología lista para ti,{' '}
              <span className="bg-gradient-to-r from-naranja to-amber-400 bg-clip-text text-transparent">
                hoy mismo
              </span>
              .
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">
              Laptops revisadas, con garantía por escrito y listas para llevar. {LEMA}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#productos"
                className="brillo flex items-center gap-2 rounded-full bg-naranja px-6 py-3.5 font-semibold shadow-xl shadow-naranja/30 transition hover:-translate-y-0.5 hover:bg-naranja-oscuro"
              >
                Ver {productos.length > 0 ? `${productos.length} equipos` : 'equipos'}
                <ArrowRight className="h-4 w-4" />
              </a>
              {numero && (
                <a
                  href={wa('¡Hola! Vi su catálogo y tengo una pregunta.')}
                  target="_blank"
                  rel="noreferrer"
                  className="vidrio-oscuro flex items-center gap-2 rounded-full px-6 py-3.5 font-semibold transition hover:-translate-y-0.5 hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4" /> Escríbenos
                </a>
              )}
            </div>
            {/* Datos rápidos (salen del inventario en vivo). */}
            {productos.length > 0 && (
              <dl className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center">
                {[
                  [String(productos.length), 'equipos listos'],
                  [desde !== null ? dinero.format(desde) : '—', 'desde'],
                  [String(marcas.length), marcas.length === 1 ? 'marca' : 'marcas']
                ].map(([valor, etiqueta]) => (
                  <div key={etiqueta} className="rounded-2xl border border-white/15 bg-white/5 px-2 py-3">
                    <dt className="sr-only">{etiqueta}</dt>
                    <dd className="font-display text-lg font-extrabold leading-none sm:text-xl">
                      {valor}
                    </dd>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-white/60">
                      {etiqueta}
                    </p>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {/* Escaparate: carrusel de equipos reales (los de mayor precio con foto). */}
          {estrellas.length > 0 && (
            <div className="relative min-w-0">
              <Carrusel productos={estrellas} onVer={abrir} />
            </div>
          )}
        </div>
      </section>

      {/* Beneficios (lo que la tienda hace de verdad) */}
      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-6 sm:px-6 md:grid-cols-4">
        {[
          [ShieldCheck, 'Garantía por escrito', 'En cada venta, en tu nota'],
          [CreditCard, 'Efectivo, tarjeta o transferencia', 'O combinados'],
          [BadgeCheck, 'Apartado con anticipo', 'Llévatelo al liquidar'],
          [Wrench, 'Servicio técnico', 'Diagnóstico y reparación']
        ].map(([Icono, titulo, texto], i) => {
          const I = Icono as typeof ShieldCheck
          return (
            <div
              key={titulo as string}
              className="vidrio tarjeta entra flex items-center gap-3 rounded-2xl p-4"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-naranja/15 to-naranja/5 text-naranja">
                <I className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold">{titulo as string}</p>
                <p className="text-xs text-slate-500">{texto as string}</p>
              </div>
            </div>
          )
        })}
      </section>

      <main id="productos" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-16 sm:px-6">
        <div className="mb-5 mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-naranja">Inventario</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Equipos disponibles
            </h2>
          </div>
        </div>
        {/* Categorías y atajos: cuadros grandes con ícono, de un toque. */}
        {(categorias.length > 1 || atajos.length > 0) && (
          <div className="-mx-4 mb-5 flex gap-2.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            {(
              [
                [null, null, 'Todo', productos.length, Sparkles] as const,
                ...(categorias.length > 1
                  ? categorias.map(([c, n]) => ['cat', c, c, n, iconoDe(c)] as const)
                  : []),
                ...atajos.map(([a, n]) => ['atajo', a, ATAJOS[a].texto, n, ATAJOS[a].icono] as const)
              ] as readonly [null | 'cat' | 'atajo', string | null, string, number, LucideIcon][]
            ).map(([tipo, valor, texto, n, Icono]) => {
              const activa =
                tipo === null
                  ? filtros.categoria === null && filtros.atajo === null
                  : tipo === 'cat'
                    ? filtros.categoria === valor
                    : filtros.atajo === valor
              return (
                <button
                  key={`${tipo}-${valor}`}
                  type="button"
                  aria-pressed={activa}
                  onClick={() => {
                    if (tipo === null) {
                      setFiltros((f) => ({ ...f, categoria: null, atajo: null }))
                      setPagina(1)
                    } else if (tipo === 'cat') cambiar('categoria', activa ? null : valor)
                    else cambiar('atajo', activa ? null : (valor as Atajo))
                  }}
                  className={`atajo flex w-[6.4rem] shrink-0 flex-col items-center gap-1.5 rounded-2xl px-2 py-3 text-center text-xs font-bold transition sm:w-28 ${
                    activa
                      ? 'bg-marino text-white shadow-lg shadow-marino/30'
                      : 'vidrio text-marino hover:-translate-y-0.5'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${activa ? 'bg-white/15' : 'bg-gradient-to-br from-naranja/20 to-naranja/5 text-naranja'}`}
                  >
                    <Icono className="h-5 w-5" />
                  </span>
                  <span className="leading-tight">{texto}</span>
                  <span className={`text-[11px] font-semibold ${activa ? 'text-white/70' : 'text-slate-400'}`}>
                    {n}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Filtros */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {condiciones.length > 1 && condiciones.map(([c]) => (
            <button
              key={c}
              type="button"
              aria-pressed={filtros.condicion === c}
              onClick={() => cambiar('condicion', filtros.condicion === c ? null : c)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${filtros.condicion === c ? 'bg-acero text-white ring-acero' : 'vidrio ring-transparent hover:-translate-y-0.5'}`}
            >
              {c}
            </button>
          ))}
          <select
            aria-label="Marca"
            value={filtros.marca ?? ''}
            onChange={(e) => cambiar('marca', e.target.value || null)}
            className="vidrio rounded-full px-3 py-1.5 text-xs font-semibold"
          >
            <option value="">Todas las marcas</option>
            {marcas.map(([m, n]) => (
              <option key={m} value={m}>{`${m} (${n})`}</option>
            ))}
          </select>
          <select
            aria-label="Precio máximo"
            value={filtros.precioMax ?? ''}
            onChange={(e) => cambiar('precioMax', e.target.value ? Number(e.target.value) : null)}
            className="vidrio rounded-full px-3 py-1.5 text-xs font-semibold"
          >
            <option value="">Cualquier precio</option>
            {[1000, 3000, 5000, 8000, 12000, 20000].map((v) => (
              <option key={v} value={v}>{`Hasta ${dinero.format(v)}`}</option>
            ))}
          </select>
          <select
            aria-label="Ordenar"
            value={filtros.orden}
            onChange={(e) => cambiar('orden', e.target.value as Orden)}
            className="vidrio ml-auto rounded-full px-3 py-1.5 text-xs font-semibold"
          >
            <option value="recientes">Más recientes</option>
            <option value="menor">Menor precio</option>
            <option value="mayor">Mayor precio</option>
          </select>
        </div>

        {error && (
          <p
            role="status"
            className="mb-4 rounded-xl bg-naranja/10 px-4 py-3 text-sm font-semibold text-naranja-oscuro"
          >
            {error}
          </p>
        )}

        {!catalogo && !error && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="vidrio overflow-hidden rounded-2xl">
                <div className="cargando aspect-[4/3]" />
                <div className="space-y-2 p-4">
                  <div className="cargando h-4 w-3/4 rounded-full" />
                  <div className="cargando h-3 w-1/2 rounded-full" />
                  <div className="cargando mt-4 h-6 w-1/3 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {catalogo && visibles.length === 0 && (
          <div className="vidrio aparece rounded-2xl p-10 text-center">
            <p className="font-display text-lg font-bold">No encontramos ese equipo por ahora</p>
            <p className="mt-1 text-sm text-slate-500">
              Pregúntanos: a veces llega mercancía nueva cada semana.
            </p>
            {numero && (
              <a
                href={wa(`¡Hola! Busco: ${filtros.texto || 'un equipo'}. ¿Lo tienen?`)}
                target="_blank"
                rel="noreferrer"
                className="brillo mt-4 inline-flex rounded-full bg-naranja px-4 py-2 text-sm font-semibold text-white"
              >
                Preguntar por WhatsApp
              </a>
            )}
          </div>
        )}

        {pag.total > 0 && (
          <p id="inicio-lista" className="mb-3 text-sm text-slate-500" aria-live="polite">
            {pag.paginas > 1
              ? `Mostrando ${pag.desde}–${pag.hasta} de ${pag.total} equipos · página ${pag.pagina} de ${pag.paginas}`
              : `${pag.total} ${pag.total === 1 ? 'equipo' : 'equipos'}`}
            {condicionUnica && pag.paginas <= 1 ? ` · ${condicionUnica.toLowerCase()}${pag.total === 1 ? '' : 's'}` : ''}
          </p>
        )}

        {/* La clave por página hace que las tarjetas vuelvan a entrar al cambiar de página. */}
        <div key={pag.pagina} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {pag.items.map((p, i) => (
            <TarjetaProducto
              key={p.id}
              p={p}
              indice={i}
              recien={nuevos.has(p.id)}
              onVer={() => abrir(p)}
              pedir={pedir(p)}
              sinCondicion={condicionUnica !== null}
            />
          ))}
        </div>

        <Paginacion pagina={pag.pagina} paginas={pag.paginas} onIr={irAPagina} />

        {/* Cómo comprar: tres pasos, lo que de verdad hace la tienda. */}
        {catalogo && (
          <section className="revela mt-16">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-naranja">Así de fácil</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Cómo comprar
            </h2>
            <ol className="mt-6 grid gap-3 sm:grid-cols-3">
              {(
                [
                  [MousePointerClick, 'Elige tu equipo', 'Mira fotos, precio y características de cada uno.'],
                  [MessageCircle, 'Escríbenos', 'Pídelo o pregunta lo que quieras por WhatsApp.'],
                  [Store, 'Llévatelo o apártalo', 'Paga en efectivo, tarjeta o transferencia, o apártalo con anticipo.']
                ] as [typeof Store, string, string][]
              ).map(([Icono, titulo, texto], i) => (
                <li
                  key={titulo}
                  className="vidrio relative flex items-start gap-4 overflow-hidden rounded-2xl p-4 sm:block sm:p-5"
                >
                  <span className="absolute -right-2 -top-4 font-display text-7xl font-extrabold text-marino/5">
                    {i + 1}
                  </span>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marino text-white shadow-lg shadow-marino/25">
                    <Icono className="h-5 w-5" />
                  </span>
                  <div className="relative">
                    <p className="font-display font-bold sm:mt-3">{titulo}</p>
                    <p className="mt-1 text-sm text-slate-500">{texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Servicios: cada uno con su ícono; toda la tarjeta abre WhatsApp. */}
        {catalogo && catalogo.servicios.length > 0 && (
          <section id="servicios" className="revela mt-16 scroll-mt-28">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-naranja">Taller</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Servicio técnico
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Laptops, computadoras de escritorio y Mac.
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
              {catalogo.servicios.map((s) => {
                const Icono = iconoServicio(s.nombre)
                const contenido = (
                  <>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-acero/12 text-acero transition group-hover:bg-naranja group-hover:text-white">
                      <Icono className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 sm:flex-1">
                      <p className="text-sm font-semibold leading-snug sm:text-base">{s.nombre}</p>
                      <p className="text-xs text-slate-500">
                        {s.precio !== null ? `Desde ${dinero.format(s.precio)}` : 'Según diagnóstico'}
                      </p>
                    </div>
                  </>
                )
                const clase =
                  'vidrio tarjeta group flex flex-col items-start gap-2.5 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:gap-3 sm:p-4'
                return numero ? (
                  <a
                    key={s.id}
                    href={wa(`¡Hola! Quiero información del servicio: ${s.nombre}.`)}
                    target="_blank"
                    rel="noreferrer"
                    className={clase}
                  >
                    {contenido}
                  </a>
                ) : (
                  <div key={s.id} className={clase}>
                    {contenido}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Cierre: invitación a escribir. */}
        {catalogo && numero && (
          <section className="revela relative mt-16 overflow-hidden rounded-3xl bg-gradient-to-br from-marino via-marino to-acero p-7 text-white sm:p-10">
            <div className="cuadricula absolute inset-0 opacity-60" />
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-naranja/30 blur-3xl" />
            <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  ¿No ves lo que buscas?
                </h2>
                <p className="mt-1 max-w-lg text-white/80">
                  Dinos qué necesitas y para qué lo vas a usar; te recomendamos el equipo ideal.
                </p>
              </div>
              <a
                href={wa('¡Hola! Busco un equipo, ¿me pueden recomendar uno?')}
                target="_blank"
                rel="noreferrer"
                className="brillo flex shrink-0 items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-semibold text-white shadow-xl shadow-black/20 transition hover:-translate-y-0.5"
              >
                <MessageCircle className="h-5 w-5" /> Escríbenos por WhatsApp
              </a>
            </div>
          </section>
        )}
      </main>

      {/* Contacto */}
      {catalogo && (
        <footer className="bg-marino-profundo text-white/85">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2">
            <div>
              <img src="./logo-oscuro.png" alt={catalogo.negocio.nombre} className="h-12 w-auto" />
              <p className="mt-3 text-sm text-white/70">{LEMA}</p>
            </div>
            <p className="text-xs text-white/50 md:text-right">
              Precios en pesos mexicanos (MXN). Confirma la disponibilidad por WhatsApp.
              <a href="#admin" className="mt-3 block text-white/35 hover:text-white/70">
                Administrar
              </a>
            </p>
          </div>
        </footer>
      )}

      {/* Botón fijo de WhatsApp */}
      {numero && (
        <a
          href={wa('¡Hola! Vi su catálogo.')}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/40 ring-4 ring-white/60 transition hover:scale-110"
        >
          <MessageCircle className="h-7 w-7" />
        </a>
      )}

      {/* Ficha del producto */}
      {abierto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={nombreProducto(abierto)}
          className="velo fixed inset-0 z-40 flex items-end justify-center bg-marino-profundo/45 p-0 backdrop-blur-md sm:items-center sm:p-6"
          onClick={() => abrir(null)}
        >
          <div
            className="vidrio-fuerte aparece max-h-[90dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-3xl p-5 sm:rounded-3xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Siempre a la vista (pegada arriba) para poder cerrar aunque se baje en la ficha. */}
            <div className="cabeza-ficha sticky -top-5 z-10 -mx-5 -mt-5 mb-4 flex items-center justify-between rounded-t-3xl bg-white px-5 pb-3 pt-5 sm:-top-7 sm:-mx-7 sm:-mt-7 sm:px-7 sm:pt-7">
              <div className="flex flex-wrap gap-1.5">
                {etiquetasFoto(abierto).map((e) => (
                  <span key={e.texto} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${e.clase}`}>
                    {e.texto}
                  </span>
                ))}
                {abierto.categoria && <Etiqueta>{abierto.categoria}</Etiqueta>}
                {abierto.condicion && <Etiqueta>{abierto.condicion}</Etiqueta>}
              </div>
              <button
                type="button"
                onClick={() => abrir(null)}
                aria-label="Cerrar"
                className="-mr-2 rounded-full bg-marino/8 p-2.5 hover:bg-marino/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {/* minmax(0,1fr) y min-w-0: sin esto, en celular la galería ensanchaba la ficha. */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="min-w-0">
                <GaleriaProducto key={abierto.id} p={abierto} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-acero">
                  {abierto.marca}
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight">
                  {nombreProducto(abierto)}
                </h2>
                <div className="mt-3">
                  <Precio precio={abierto.precio} antes={abierto.precioAntes ?? null} grande />
                </div>
                <dl className="specs mt-5 overflow-hidden rounded-2xl text-sm">
                  {especificaciones(abierto).map(([k, v]) => {
                    const Icono = ICONO_SPEC[k] ?? Tag
                    return (
                      <div key={k} className="flex items-start gap-3 px-3.5 py-2.5">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-acero/12 text-acero">
                          <Icono className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{k}</dt>
                          <dd className="font-semibold leading-snug">{v}</dd>
                        </div>
                      </div>
                    )
                  })}
                </dl>
                {abierto.accesorios.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Incluye
                    </p>
                    <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {abierto.accesorios.map((a) => (
                        <li key={a} className="flex items-center gap-2 text-sm font-semibold">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="barra-pedir sticky -bottom-5 z-10 -mx-5 mt-6 flex gap-2 px-5 pb-5 pt-3 sm:static sm:mx-0 sm:p-0">
                  {numero && (
                    <a
                      href={wa(mensajeProducto(abierto, enlaceDe(abierto)))}
                      target="_blank"
                      rel="noreferrer"
                      className="brillo flex flex-1 items-center justify-center gap-2 rounded-full bg-naranja px-4 py-3 font-semibold text-white shadow-lg shadow-naranja/30 transition hover:bg-naranja-oscuro"
                    >
                      <MessageCircle className="h-4 w-4" /> Pedir por WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void compartir(abierto)}
                    aria-label="Compartir"
                    className="vidrio flex shrink-0 items-center justify-center rounded-full px-4 py-3 transition hover:-translate-y-0.5"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

function idDelHash(): string | null {
  const m = /^#\/p\/(.+)$/.exec(location.hash)
  return m ? decodeURIComponent(m[1]!) : null
}
