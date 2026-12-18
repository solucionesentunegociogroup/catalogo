import { Snowflake } from 'lucide-react'

/**
 * Toque navideño: gorrito sobre el mouse del logo y una franja de «Felices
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

/** Dibujado sobre la misma medida que el logo (960 × 347), así cae justo en el mouse. */
function Gorrito() {
  return (
    <svg
      viewBox="0 0 960 347"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <g transform="translate(6 12) rotate(-24 100 150)">
        <path
          d="M42 150 C 50 95, 85 60, 120 52 C 150 46, 175 60, 190 82 C 168 74, 150 80, 150 100 L 158 150 Z"
          fill="#d62b2b"
        />
        <path
          d="M120 52 C 150 46, 175 60, 190 82 C 175 78, 162 84, 156 96 C 150 80, 138 64, 120 52 Z"
          fill="#b01e1e"
        />
        <rect
          x="34"
          y="140"
          width="134"
          height="26"
          rx="13"
          fill="#fff"
          stroke="#dfe5ec"
          strokeWidth="3"
        />
        <circle cx="193" cy="88" r="15" fill="#fff" stroke="#dfe5ec" strokeWidth="3" />
      </g>
    </svg>
  )
}

/** Franja delgada arriba de la página, solo en temporada. */
export function FranjaFiestas() {
  if (!esTemporadaNavidena()) return null
  return (
    <div className="flex items-center justify-center gap-2 bg-marino-profundo px-4 py-1.5 text-center text-xs font-semibold text-white sm:text-sm">
      <Snowflake className="h-3.5 w-3.5 shrink-0 text-naranja" aria-hidden="true" />
      ¡Felices fiestas! Gracias por tu confianza este año.
      <Snowflake className="h-3.5 w-3.5 shrink-0 text-naranja" aria-hidden="true" />
    </div>
  )
}
