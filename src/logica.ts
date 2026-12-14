/** Lo que entrega la función pública `catalogo` (ver supabase/functions/catalogo/core.ts). */
export interface Producto {
  id: string
  marca: string
  modelo: string
  categoria: string | null
  condicion: string | null
  sku: string | null
  precio: number | null
  piezas: number
  procesador: string | null
  memoriaRAM: string | null
  almacenamiento: string | null
  gpu: string | null
  color: string | null
  accesorios: string[]
  alta: string | null
  /** El precio de antes si se rebajó en los últimos 30 días (para tacharlo). */
  precioAntes?: number | null
  /** La foto principal en chico (la de la tarjeta), o null si el equipo no tiene. */
  foto?: string | null
  /** Hasta 5 fotos: grande para la ficha y miniatura. */
  fotos?: { url: string; miniatura: string }[]
}

/** Las fotos de la ficha (grande + miniatura); con solo la foto anterior, esa. */
export function fotosDe(p: Producto): { url: string; miniatura: string }[] {
  if (p.fotos && p.fotos.length > 0) return p.fotos
  return p.foto ? [{ url: p.foto, miniatura: p.foto }] : []
}

export interface Servicio {
  id: string
  nombre: string
  precio: number | null
}

export interface Catalogo {
  negocio: { nombre: string; telefono: string; domicilio: string; correo: string }
  productos: Producto[]
  servicios: Servicio[]
  version: string
}

export const dinero = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0
})

/** «Lenovo ThinkPad T480» (sin repetir la marca si el modelo ya la trae). */
export function nombreProducto(p: Pick<Producto, 'marca' | 'modelo'>): string {
  if (!p.marca) return p.modelo
  return p.modelo.toLowerCase().startsWith(p.marca.toLowerCase())
    ? p.modelo
    : `${p.marca} ${p.modelo}`
}

/**
 * La versión corta de una característica para la tarjeta: sin el detalle entre
 * paréntesis del final («Intel Core i5-1135G7 (11ª gen, 4 núcleos…)» → «Intel
 * Core i5-1135G7»). La ficha muestra el texto completo.
 */
export function resumen(texto: string): string {
  const corto = texto.replace(/\s*\([^()]*\)\s*$/, '').trim()
  return corto || texto
}

/** Las características que SÍ están capturadas (no se inventa ninguna). */
export function especificaciones(p: Producto): [string, string][] {
  const filas: [string, string | null][] = [
    ['Procesador', p.procesador],
    ['Memoria RAM', p.memoriaRAM],
    ['Almacenamiento', p.almacenamiento],
    ['Tarjeta gráfica', p.gpu],
    ['Color', p.color],
    ['Condición', p.condicion],
    ['Código', p.sku]
  ]
  return filas.filter((f): f is [string, string] => f[1] !== null)
}

function sinAcentos(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

export type Orden = 'recientes' | 'menor' | 'mayor'

/** Atajos de la portada: lo que más busca la gente, además de la categoría. */
export type Atajo = 'gamer' | 'ram16' | 'nuevos' | 'rebajas'

const DIA = 86_400_000
/** «Nuevo ingreso»: llegó en los últimos 7 días. */
export function esNuevo(p: Pick<Producto, 'alta'>, ahora = Date.now()): boolean {
  const t = Date.parse(p.alta ?? '')
  return Number.isFinite(t) && ahora - t <= 7 * DIA && ahora - t >= -DIA
}

/** ¿Trae tarjeta de video dedicada (no la integrada)? */
export function graficaDedicada(gpu: string | null): boolean {
  if (!gpu) return false
  return /\b(rtx|gtx|quadro|radeon\s*(rx|pro)|rx\s*\d{3,4}|arc\s*a\d)/i.test(gpu)
}

/** GB de RAM («16 GB DDR4 3200 MHz» → 16), o null. */
export function gbRam(ram: string | null): number | null {
  const m = /(\d+)\s*GB/i.exec(ram ?? '')
  return m ? Number(m[1]) : null
}

export function cumpleAtajo(p: Producto, a: Atajo, ahora = Date.now()): boolean {
  if (a === 'gamer') return graficaDedicada(p.gpu)
  if (a === 'ram16') return (gbRam(p.memoriaRAM) ?? 0) >= 16
  if (a === 'nuevos') return esNuevo(p, ahora)
  return rebaja(p) !== null
}

/** Porcentaje de descuento (redondeado) si tiene precio de antes más alto. */
export function rebaja(p: Pick<Producto, 'precio' | 'precioAntes'>): number | null {
  if (p.precio === null || !p.precioAntes || p.precioAntes <= p.precio) return null
  return Math.max(1, Math.round((1 - p.precio / p.precioAntes) * 100))
}

/**
 * Las características cortas para los chips de la tarjeta («i5-1135G7»,
 * «16 GB», «512 GB SSD», «RTX 3050»). La gráfica solo si es dedicada.
 */
export function chipsDe(p: Producto): { tipo: 'cpu' | 'ram' | 'disco' | 'gpu'; texto: string }[] {
  const res: { tipo: 'cpu' | 'ram' | 'disco' | 'gpu'; texto: string }[] = []
  if (p.procesador) {
    const cpu = resumen(p.procesador)
      .replace(/\b(intel|amd|apple)\b\s*/gi, '')
      .replace(/\bcore\s+(?=(i\d|ultra))/i, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (cpu) res.push({ tipo: 'cpu', texto: cpu })
  }
  const gb = gbRam(p.memoriaRAM)
  if (gb) res.push({ tipo: 'ram', texto: `${gb} GB RAM` })
  else if (p.memoriaRAM) res.push({ tipo: 'ram', texto: resumen(p.memoriaRAM) })
  if (p.almacenamiento) {
    const m = /(\d+(?:[.,]\d+)?)\s*(TB|GB)/i.exec(p.almacenamiento)
    const tipo = /ssd|nvme|m\.2/i.test(p.almacenamiento) ? ' SSD' : /hdd|disco duro/i.test(p.almacenamiento) ? ' HDD' : ''
    res.push({ tipo: 'disco', texto: m ? `${m[1]} ${m[2]!.toUpperCase()}${tipo}` : resumen(p.almacenamiento) })
  }
  if (graficaDedicada(p.gpu)) {
    const m = /\b((rtx|gtx|quadro|rx|arc)\s*[a-z]?\s*\d{3,4}[a-z]*(\s*ti)?)/i.exec(p.gpu!)
    res.push({ tipo: 'gpu', texto: m ? m[1]!.replace(/\s+/g, ' ').toUpperCase().replace('TI', 'Ti') : resumen(p.gpu!) })
  }
  return res
}

export interface Filtros {
  texto: string
  categoria: string | null
  condicion: string | null
  marca: string | null
  precioMax: number | null
  orden: Orden
  atajo: Atajo | null
}

export const filtrosVacios: Filtros = {
  texto: '',
  categoria: null,
  condicion: null,
  marca: null,
  precioMax: null,
  orden: 'recientes',
  atajo: null
}

/** Busca por nombre, marca, modelo, código, categoría, procesador, capacidad… */
export function filtrar(productos: Producto[], f: Filtros): Producto[] {
  const palabras = sinAcentos(f.texto).split(/\s+/).filter(Boolean)
  const lista = productos.filter((p) => {
    if (f.categoria && p.categoria !== f.categoria) return false
    if (f.condicion && p.condicion !== f.condicion) return false
    if (f.marca && p.marca !== f.marca) return false
    if (f.precioMax !== null && (p.precio === null || p.precio > f.precioMax)) return false
    if (f.atajo && !cumpleAtajo(p, f.atajo)) return false
    if (palabras.length === 0) return true
    const todo = sinAcentos(
      [
        p.marca,
        p.modelo,
        p.sku,
        p.categoria,
        p.condicion,
        p.procesador,
        p.memoriaRAM,
        p.almacenamiento,
        p.gpu
      ]
        .filter(Boolean)
        .join(' ')
    )
    const junto = todo.replace(/\s+/g, '')
    return palabras.every((w) => todo.includes(w) || junto.includes(w))
  })
  if (f.orden === 'recientes') return lista
  const signo = f.orden === 'menor' ? 1 : -1
  // Sin precio al final, en los dos órdenes.
  return [...lista].sort((a, b) => {
    if (a.precio === null) return 1
    if (b.precio === null) return -1
    return (a.precio - b.precio) * signo
  })
}

/** Valores distintos con cuántos hay de cada uno (para chips y filtros). */
export function conteo(
  productos: Producto[],
  campo: 'categoria' | 'condicion' | 'marca'
): [string, number][] {
  const m = new Map<string, number>()
  for (const p of productos) {
    const v = p[campo]
    if (v) m.set(v, (m.get(v) ?? 0) + 1)
  }
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
}

/** Número para wa.me: México con 52 si viene a 10 dígitos. Vacío si no sirve. */
export function numeroWhatsApp(telefono: string): string {
  const d = telefono.replace(/\D/g, '')
  if (d.length === 10) return `52${d}`
  if (d.length === 12 && d.startsWith('52')) return d
  if (d.length === 13 && d.startsWith('521')) return `52${d.slice(3)}`
  return ''
}


export function mensajeProducto(p: Producto, enlace: string): string {
  const precio = p.precio !== null ? ` (${dinero.format(p.precio)})` : ''
  return `¡Hola! Quiero pedir ${nombreProducto(p)}${precio}. ¿Sigue disponible?\n${enlace}`
}

export function urlWhatsApp(numero: string, mensaje: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`
}

export const POR_PAGINA = 50

export interface Pagina<T> {
  items: T[]
  /** 1, 2, 3… (ya ajustada si se pidió una que no existe). */
  pagina: number
  paginas: number
  /** Posición del primero y del último que se ven (1-based); 0 si no hay. */
  desde: number
  hasta: number
  total: number
}

/** Corta la lista en páginas. Si la página pedida ya no existe (se vendieron equipos), va a la última. */
export function paginar<T>(lista: T[], pagina: number, porPagina = POR_PAGINA): Pagina<T> {
  const total = lista.length
  const paginas = Math.max(1, Math.ceil(total / porPagina))
  const actual = Math.min(Math.max(1, Math.floor(pagina) || 1), paginas)
  const inicio = (actual - 1) * porPagina
  const items = lista.slice(inicio, inicio + porPagina)
  return {
    items,
    pagina: actual,
    paginas,
    desde: total === 0 ? 0 : inicio + 1,
    hasta: inicio + items.length,
    total
  }
}

/**
 * Botones de página a mostrar: siempre la primera, la última y las vecinas de
 * la actual; '…' donde se saltan. Ej.: 1 … 4 5 6 … 12.
 */
export function botonesPagina(actual: number, paginas: number): (number | '…')[] {
  const set = new Set([1, paginas, actual - 1, actual, actual + 1])
  const nums = [...set].filter((n) => n >= 1 && n <= paginas).sort((a, b) => a - b)
  const res: (number | '…')[] = []
  for (const n of nums) {
    const previo = res[res.length - 1]
    if (typeof previo === 'number' && n - previo === 2) res.push(previo + 1)
    else if (typeof previo === 'number' && n - previo > 2) res.push('…')
    res.push(n)
  }
  return res
}

/** Para la portada: los equipos con foto de mayor precio (los más llamativos). */
export function destacados(productos: Producto[], n = 5): Producto[] {
  return productos
    .filter((p) => fotosDe(p).length > 0)
    .sort((a, b) => (b.precio ?? 0) - (a.precio ?? 0))
    .slice(0, n)
}

/** El precio más bajo publicado (para «desde $…»), o null si no hay precios. */
export function precioDesde(productos: Producto[]): number | null {
  const precios = productos.map((p) => p.precio).filter((x): x is number => x !== null && x > 0)
  return precios.length > 0 ? Math.min(...precios) : null
}

export type TipoServicio =
  | 'diagnostico'
  | 'sistema'
  | 'programas'
  | 'limpieza'
  | 'virus'
  | 'datos'
  | 'pantalla'
  | 'teclado'
  | 'bateria'
  | 'disco'
  | 'memoria'
  | 'ventilador'
  | 'carga'
  | 'bisagras'
  | 'tarjeta'
  | 'red'
  | 'otro'

/** De qué trata un servicio (por su nombre), para ponerle su ícono. */
export function tipoServicio(nombre: string): TipoServicio {
  const n = nombre.toLowerCase()
  const reglas: [RegExp, TipoServicio][] = [
    [/diagn/, 'diagnostico'],
    [/virus/, 'virus'],
    [/respaldo|recupera/, 'datos'],
    [/limpieza|pasta/, 'limpieza'],
    [/programa/, 'programas'],
    [/windows|macos|formate|sistema/, 'sistema'],
    [/pantalla|display/, 'pantalla'],
    [/teclado/, 'teclado'],
    [/bater/, 'bateria'],
    [/disco|ssd/, 'disco'],
    [/memoria|ram/, 'memoria'],
    [/ventilador/, 'ventilador'],
    [/carga/, 'carga'],
    [/bisagra/, 'bisagras'],
    [/tarjeta madre|placa/, 'tarjeta'],
    [/red|impresora|wifi/, 'red']
  ]
  return reglas.find(([r]) => r.test(n))?.[1] ?? 'otro'
}
