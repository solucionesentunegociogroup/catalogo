import { Check, MousePointer2, WifiOff } from 'lucide-react'
import type { IdProblema } from './problemas'

/**
 * La laptop de la portada: actúa la falla que eligió el cliente. El mouse y su
 * cable en forma de S son los del logotipo.
 */
export function LaptopConFalla(estado: Estado) {
  return (
    <div className="mx-auto w-full max-w-[16rem] sm:max-w-sm lg:max-w-none">
      <Laptop {...estado} conMouse />
    </div>
  )
}

/** La misma laptop, chica, junto al formulario (se dibuja grande y se reduce). */
export function LaptopChica(estado: Estado) {
  return (
    <div
      aria-hidden
      className="h-[4.6rem] w-[7.2rem] shrink-0 overflow-hidden sm:h-[5.7rem] sm:w-36"
    >
      <div className="w-[26.7rem] origin-top-left scale-[0.3] sm:scale-[0.375]">
        <Laptop {...estado} />
      </div>
    </div>
  )
}

interface Estado {
  falla: IdProblema | null
  /** El cliente ya llenó todo: la falla se borra y sale la palomita. */
  arreglada: boolean
}

function Laptop({ falla, arreglada, conMouse = false }: Estado & { conMouse?: boolean }) {
  return (
    <div aria-hidden className="relative aspect-[500/390] w-full">
      <svg viewBox="0 0 500 390" className="absolute inset-0 h-full w-full" fill="none">
        {conMouse && (
          <>
            <path
              className="cable"
              pathLength={1}
              d="M446 268 C 520 285 470 312 400 306 C 320 299 300 330 352 338"
              stroke="#8db4d3"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <g transform="rotate(62 392 345)">
              <rect
                x="368"
                y="306"
                width="48"
                height="78"
                rx="24"
                fill="#0f2236"
                stroke="#8db4d3"
                strokeWidth="6"
              />
              <path d="M370 338 H414" stroke="#8db4d3" strokeWidth="5" />
              <rect
                className="rueda"
                x="386"
                y="314"
                width="12"
                height="20"
                rx="6"
                fill="#e87524"
              />
            </g>
          </>
        )}
        <rect
          x="46"
          y="6"
          width="368"
          height="246"
          rx="16"
          fill="#060f19"
          stroke="#47728f"
          strokeWidth="5"
        />
        <path d="M14 254 H446 L436 270 Q434 274 428 274 H32 Q26 274 24 270 Z" fill="#8db4d3" />
        <path d="M192 254 H268 Q266 262 258 262 H202 Q194 262 192 254Z" fill="#47728f" />
      </svg>
      <div
        key={falla ?? 'lista'}
        className="pantalla absolute left-[11.6%] top-[5%] h-[55.6%] w-[68.8%] overflow-hidden rounded-[2.5%] text-marino"
      >
        <Escena falla={falla} />
        {arreglada && (
          <div className="absolute inset-0">
            <div className="reparada absolute inset-0 flex items-center justify-center bg-white">
              <svg viewBox="0 0 100 100" className="h-3/5" fill="none">
                <circle className="reparada-disco" cx="50" cy="50" r="46" fill="#047857" />
                <path
                  className="reparada-palomita"
                  pathLength={1}
                  d="M29 52 L44 67 L72 35"
                  stroke="#fff"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="reparada-barrido absolute inset-y-0 left-0 w-full">
              <span className="block h-full w-[5%] bg-naranja" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Escena({ falla }: { falla: IdProblema | null }) {
  switch (falla) {
    case 'lenta':
      return (
        <div className="flex h-full flex-col items-center justify-center gap-[6%] bg-[#dfe8ef]">
          <span className="espera h-9 w-9 rounded-full border-4 border-marino/15 border-t-naranja sm:h-12 sm:w-12" />
          <span className="font-display text-sm font-bold sm:text-lg">No responde…</span>
          <span className="block h-2 w-3/5 overflow-hidden rounded-full bg-marino/15">
            <span className="atorada block h-full origin-left bg-acero" />
          </span>
        </div>
      )
    case 'enciende':
      return (
        <div className="relative h-full bg-black">
          <span className="apagon absolute inset-0 bg-white" />
          <span className="foquito absolute bottom-[8%] right-[6%] h-2 w-2 rounded-full bg-naranja" />
        </div>
      )
    case 'internet':
      return (
        <div className="flex h-full flex-col items-center justify-center gap-2 bg-white">
          <WifiOff className="sin-senal h-10 w-10 text-naranja-oscuro sm:h-14 sm:w-14" />
          <span className="font-display text-sm font-bold sm:text-lg">Sin conexión</span>
        </div>
      )
    case 'virus':
      return (
        <div className="relative h-full bg-acero">
          {(
            [
              ['6%', '8%'],
              ['42%', '20%'],
              ['14%', '40%'],
              ['46%', '54%']
            ] as const
          ).map(([left, top], i) => (
            <span
              key={left}
              className="aviso absolute w-[48%] overflow-hidden rounded bg-white shadow-lg"
              style={{ left, top, animationDelay: `${i * 220}ms` }}
            >
              <span className="block bg-red-700 px-2 py-0.5 text-[10px] font-bold text-white sm:text-xs">
                ¡ALERTA!
              </span>
              <span className="block px-2 py-1 text-[10px] font-semibold leading-tight sm:py-2 sm:text-xs">
                Llama ya a este número
              </span>
            </span>
          ))}
        </div>
      )
    case 'piezas':
      return (
        <div className="relative h-full bg-gradient-to-br from-acero-claro to-acero">
          <span className="franja absolute inset-y-0 left-[70%] w-[3%] bg-fuchsia-500" />
          <span className="franja absolute inset-y-0 left-[76%] w-[1.5%] bg-lime-400" />
          <svg
            viewBox="0 0 340 216"
            className="absolute inset-0 h-full w-full"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
          >
            {[
              'M130 90 L60 40 L0 30',
              'M130 90 L150 30 L140 0',
              'M130 90 L230 60 L340 70',
              'M130 90 L190 150 L200 216',
              'M130 90 L70 140 L50 216',
              'M95 65 L145 48 L180 75 L160 120 L100 115 Z'
            ].map((d) => (
              <path key={d} className="grieta" pathLength={1} d={d} />
            ))}
          </svg>
        </div>
      )
    case 'otra':
      return (
        <div className="flex h-full flex-col justify-center bg-[#1c5fa8] px-[10%] text-white">
          <span className="font-display text-4xl font-bold leading-none sm:text-6xl">:(</span>
          <span className="mt-3 text-xs font-semibold leading-snug sm:text-base">
            Algo salió mal<span className="cursor-texto">_</span>
          </span>
        </div>
      )
    default:
      return (
        <div className="flex h-full items-center justify-center bg-white">
          <img src="../simbolo.png" alt="" className="h-3/5 w-auto" />
        </div>
      )
  }
}

/** Qué hace TeamViewer: el mouse del taller y el del cliente se mueven igual. */
export function DosPantallas() {
  return (
    <div aria-hidden className="remoto mx-auto flex w-full max-w-3xl items-center">
      <Pantalla titulo="En el taller" />
      <svg viewBox="0 0 120 60" className="w-[16%] shrink-0" fill="none" strokeLinecap="round">
        <path d="M0 30 C 40 -10 80 70 120 30" stroke="#47728f" strokeWidth="5" />
        <path
          className="pulso"
          pathLength={1}
          d="M0 30 C 40 -10 80 70 120 30"
          stroke="#e87524"
          strokeWidth="5"
        />
      </svg>
      <Pantalla titulo="En tu casa" />
    </div>
  )
}

function Pantalla({ titulo }: { titulo: string }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border-4 border-acero bg-white sm:rounded-xl">
        <span className="absolute left-[10%] top-[16%] h-[7%] w-[45%] rounded-full bg-marino/20" />
        <span className="absolute left-[10%] top-[32%] h-[7%] w-[80%] overflow-hidden rounded-full bg-marino/10">
          <span className="remoto-avance block h-full origin-left bg-naranja" />
        </span>
        <span className="remoto-boton absolute bottom-[14%] right-[10%] h-[20%] w-[30%] rounded-full bg-marino" />
        <span className="remoto-listo absolute bottom-[12%] left-[10%] flex aspect-square h-[26%] items-center justify-center rounded-full bg-emerald-700 text-white">
          <Check className="h-3/5 w-3/5" strokeWidth={3} />
        </span>
        <span className="remoto-mouse absolute inset-0">
          <MousePointer2 className="absolute left-[74%] top-[74%] h-5 w-5 fill-naranja text-white sm:h-7 sm:w-7" />
        </span>
      </div>
      <p className="mt-2 text-center text-sm font-semibold text-white/85 sm:text-base">{titulo}</p>
    </div>
  )
}
