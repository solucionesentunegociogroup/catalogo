/**
 * Toque navideño: gorrito sobre la última «S» del logo y una franja de «Felices
 * fiestas». Sale solo del 1 de diciembre al 6 de enero; el resto del año el
 * logo queda como siempre, sin tener que volver a publicar.
 */
export function esTemporadaNavidena(hoy = new Date()): boolean {
  const mes = hoy.getMonth()
  return mes === 11 || (mes === 0 && hoy.getDate() <= 6)
}

/** El logo, con el gorrito encima en temporada. */
export function LogoSitio({ src, alt }: { src: string; alt: string }) {
  const navidad = esTemporadaNavidena()
  return (
    <span className="logo-sitio relative block">
      <img src={src} alt={alt} className="h-9 w-auto sm:h-11" />
      {navidad && <Gorrito />}
    </span>
  )
}

/**
 * Gorrito sobre la última «S» de SOLUCIONES. Está dibujado sobre la misma medida que
 * el logo (960 × 347), así cae justo en la letra a cualquier tamaño.
 */
function Gorrito() {
  return (
    <svg
      viewBox="0 0 960 347"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id="gorrito-rojo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e8453c" />
          <stop offset="1" stopColor="#b3191f" />
        </linearGradient>
        <radialGradient id="gorrito-pelo" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e4e9f0" />
        </radialGradient>
      </defs>
      {/* Dibujado para la primera S y recorrido hasta la última; la punta cae hacia afuera. */}
      <g transform="translate(640 -5) rotate(-9 272 128)">
        <g className="gorrito">
          {/* Cuerpo: sube desde la S y cae hacia la derecha, por fuera del logo. */}
          <path
            d="M236 128 C 238 92, 258 62, 292 52 C 322 43, 352 52, 368 78 C 375 90, 377 102, 374 112 C 366 98, 352 90, 340 96 C 330 102, 318 114, 310 128 Z"
            fill="url(#gorrito-rojo)"
          />
          <path
            d="M292 52 C 322 43, 352 52, 368 78 C 352 66, 330 62, 312 70 C 302 74, 296 66, 292 52 Z"
            fill="#ffffff"
            opacity=".18"
          />
          <path
            d="M300 128 C 306 108, 320 92, 342 90"
            fill="none"
            stroke="#8f1218"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".45"
          />
          <circle
            cx="374"
            cy="118"
            r="14"
            fill="url(#gorrito-pelo)"
            stroke="#d3dae3"
            strokeWidth="2"
          />
          {/* Banda de peluche con la orilla ondulada. */}
          <path
            d="M228 124 q 6 -9 12 -2 q 6 -9 12 -2 q 6 -9 12 -2 q 6 -9 12 -2 q 6 -9 12 -2 q 6 -9 12 -2 q 6 -8 11 -1 q 9 7 2 14 q 5 9 -4 12 q -6 7 -12 1 q -6 7 -12 1 q -6 7 -12 1 q -6 7 -12 1 q -6 7 -12 1 q -6 7 -12 1 q -8 2 -8 -8 q -6 -8 1 -14 Z"
            fill="url(#gorrito-pelo)"
            stroke="#d3dae3"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  )
}

/** Foquitos de la guirnalda: rojo, dorado, verde, azul y el naranja de la marca. */
const COLORES = ['#ff4d4d', '#ffd23f', '#3ddc84', '#4da3ff', '#e87524']

type Punto = [number, number]

/** Punto de una curva cuadrática (inicio, control, fin) en t ∈ [0, 1]. */
function enCurva([a, b, c]: [Punto, Punto, Punto], t: number): Punto {
  const u = 1 - t
  return [
    u * u * a[0] + 2 * u * t * b[0] + t * t * c[0],
    u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]
  ]
}

/** Columpios del cable por el borde de arriba; no bajan por el lado para no tapar el título. */
const TRAMOS: [Punto, Punto, Punto][] = [
  [
    [0, 3],
    [40, 40],
    [80, 5]
  ],
  [
    [80, 5],
    [120, 38],
    [160, 4]
  ],
  [
    [160, 4],
    [200, 34],
    [240, 2]
  ]
]

const FOCOS = TRAMOS.flatMap((tramo) => [0.25, 0.5, 0.75].map((t) => enCurva(tramo, t)))

/**
 * Guirnalda de foquitos que cuelga en una esquina de la parte de arriba de la
 * página. Va dentro de un contenedor con `position: relative`.
 */
export function LucesEsquina({
  lado,
  chica = false
}: {
  lado: 'izquierda' | 'derecha'
  /** Siempre del tamaño del celular, donde el título llega cerca de la esquina. */
  chica?: boolean
}) {
  if (!esTemporadaNavidena()) return null
  return (
    <svg
      viewBox="0 0 240 46"
      aria-hidden="true"
      className={`luces-esquina pointer-events-none absolute top-0 z-10 h-auto w-44 ${chica ? '' : 'sm:w-64'} ${
        lado === 'izquierda' ? 'left-0' : 'right-0 -scale-x-100'
      }`}
    >
      {TRAMOS.map(([a, b, c], i) => (
        <path
          key={i}
          d={`M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`}
          fill="none"
          stroke="#8fa79a"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ))}
      {FOCOS.map(([x, y], i) => {
        const color = COLORES[i % COLORES.length]
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x="-2.6" y="-1" width="5.2" height="5" rx="1" fill="#5b6b62" />
            <ellipse
              className="foquito"
              style={{ animationDelay: `${(i * 0.37) % 2.2}s`, color }}
              cx="0"
              cy="10"
              rx="4.6"
              ry="6.6"
              fill={color}
            />
          </g>
        )
      })}
    </svg>
  )
}

/** Franja delgada arriba de la página, solo en temporada. */
export function FranjaFiestas() {
  if (!esTemporadaNavidena()) return null
  return (
    <div className="flex items-center justify-center gap-2 bg-marino-profundo px-4 py-1.5 text-center text-xs font-semibold text-white sm:text-sm">
      <span className="flex gap-1" aria-hidden="true">
        <i className="foquito-chico" style={{ color: '#ff4d4d' }} />
        <i className="foquito-chico" style={{ color: '#ffd23f', animationDelay: '.4s' }} />
        <i className="foquito-chico" style={{ color: '#3ddc84', animationDelay: '.8s' }} />
      </span>
      ¡Felices fiestas! Gracias por tu confianza este año.
      <span className="flex gap-1" aria-hidden="true">
        <i className="foquito-chico" style={{ color: '#4da3ff', animationDelay: '.2s' }} />
        <i className="foquito-chico" style={{ color: '#e87524', animationDelay: '.6s' }} />
        <i className="foquito-chico" style={{ color: '#ff4d4d', animationDelay: '1s' }} />
      </span>
    </div>
  )
}
