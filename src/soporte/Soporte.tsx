import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowRight, Download, Laptop, MessageCircle, TriangleAlert } from 'lucide-react'
import { ImagenProducto, Precio } from '../componentes'
import { fotosDe, nombreProducto, urlWhatsApp } from '../logica'
import { useCatalogo } from '../useCatalogo'
import { FranjaFiestas, LogoSitio, LucesEsquina } from '../Navidad'
import { useRevela } from '../useRevela'
import { CableGuia } from '../CableGuia'
import { DosPantallas, LaptopChica, LaptopConFalla } from './Dibujos'
import { mandarHoja } from './mandarHoja'
import { mensajeSoporte, PROBLEMAS, type IdProblema } from './problemas'

const CATALOGO = '../'
/** Descarga oficial de TeamViewer QuickSupport (se abre sin instalarse). */
const TEAMVIEWER_WINDOWS = 'https://download.teamviewer.com/download/TeamViewerQS.exe'
const TEAMVIEWER_MAC = 'https://download.teamviewer.com/download/TeamViewerQS.dmg'
/** WhatsApp de soporte: es distinto al de ventas (el del catálogo, que sale de Configuración). */
const NUMERO_SOPORTE = '526867114531'

const PASOS_REMOTO: [string, string][] = [
  ['Escríbenos por WhatsApp', 'Dinos qué necesitas y acordamos a qué hora conectarnos.'],
  [
    'Abre TeamViewer',
    'Si tu equipo tiene el ícono «SETN Soporte», ábrelo y TeamViewer se abre solo. Si no lo tienes, descárgalo aquí abajo: se usa sin instalarse.'
  ],
  [
    'Mándanos tu ID y contraseña',
    'Aparecen en la ventana de TeamViewer. Envíalos en el mismo chat; la contraseña es solo para conectarnos a tu equipo.'
  ],
  [
    'Mira lo que hacemos',
    'Vemos tu pantalla y movemos el mouse mientras tú sigues ahí. Guarda tu trabajo y cierra lo que sea privado.'
  ],
  ['Cierra TeamViewer al terminar', 'Con eso se corta la conexión y ya no podemos entrar.']
]

/** Renglón para escribir, como en una nota de papel. */
const RENGLON =
  'rounded-t-lg border-0 border-b-[3px] border-marino bg-fondo px-3 font-semibold text-marino outline-none transition placeholder:font-normal placeholder:text-slate-500 hover:bg-acero-claro/25 focus:border-naranja-oscuro focus:bg-naranja/10'

export default function Soporte() {
  const { catalogo } = useCatalogo()
  useRevela(catalogo)
  const [id, setId] = useState<IdProblema | null>(null)
  const [nombre, setNombre] = useState('')
  const [equipo, setEquipo] = useState('')
  const [detalle, setDetalle] = useState('')
  const problema = PROBLEMAS.find((p) => p.id === id) ?? null
  // Con todo lleno (y un respiro sin escribir), la laptop del dibujo queda arreglada.
  const completo = Boolean(problema) && nombre.trim() !== '' && detalle.trim().length >= 4
  const [arreglada, setArreglada] = useState(false)
  useEffect(() => {
    if (!completo) {
      setArreglada(false)
      return
    }
    const t = window.setTimeout(() => setArreglada(true), 700)
    return () => window.clearTimeout(t)
  }, [completo, detalle])
  const enVenta = (catalogo?.productos ?? []).filter((p) => fotosDe(p).length > 0).slice(0, 4)

  const hoja = useRef<HTMLDivElement | null>(null)
  const enviando = useRef(false)
  const [mandado, setMandado] = useState(false)
  const liga = urlWhatsApp(
    NUMERO_SOPORTE,
    mensajeSoporte({ problema: problema?.titulo ?? '', nombre, equipo, detalle })
  )

  async function enviar(e: FormEvent): Promise<void> {
    e.preventDefault()
    if (!problema || enviando.current) return
    enviando.current = true
    if (hoja.current) await mandarHoja(hoja.current)
    enviando.current = false
    setMandado(true)
    location.href = liga
  }

  return (
    <div className="relative min-h-screen bg-fondo">
      <CableGuia destino="#mandar" lado="izquierda" orilla="72rem" cuando={catalogo} />
      <FranjaFiestas />
      <header className="sticky top-0 z-30 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <LogoSitio src="../logo.png" alt="Soluciones en tu Negocio" />
          <a
            href={CATALOGO}
            className="flex items-center gap-2 py-2 font-semibold text-marino underline decoration-naranja decoration-2 underline-offset-8 transition hover:text-naranja-oscuro"
          >
            <Laptop className="h-4 w-4" /> Ver catálogo
          </a>
        </div>
      </header>

      <form onSubmit={enviar}>
        {/* El cliente escoge la falla y la laptop la actúa. */}
        <section className="relative bg-marino-profundo text-white">
          <LucesEsquina lado="derecha" chica />
          <div className="mx-auto grid max-w-6xl gap-x-14 gap-y-5 px-4 pb-10 pt-7 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:py-14">
            <fieldset className="contents">
              <legend className="contents">
                <h1 className="font-display text-[2rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:col-start-1 lg:row-start-1 lg:self-end">
                  ¿Qué le pasa a tu equipo?
                </h1>
              </legend>
              <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
                <LaptopConFalla falla={id} arreglada={arreglada} />
              </div>
              <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
                {PROBLEMAS.map((p, i) => {
                  const activo = p.id === id
                  return (
                    <label
                      key={p.id}
                      style={{ animationDelay: `${i * 60}ms` }}
                      className={`entra flex min-h-12 cursor-pointer items-center border-l-4 py-2 pr-2 text-lg leading-tight transition-[padding,color,border-color] duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white sm:text-xl ${
                        activo
                          ? 'border-naranja pl-6 font-bold text-white'
                          : 'border-white/20 pl-4 text-white/75 hover:border-white/60 hover:pl-6 hover:text-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="problema"
                        value={p.id}
                        checked={activo}
                        onChange={() => setId(p.id)}
                        required
                        className="sr-only"
                      />
                      {p.titulo}
                    </label>
                  )
                })}
                <a
                  href="#nota"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-naranja-oscuro px-6 py-3.5 font-semibold text-white transition duration-300 hover:bg-white hover:text-marino"
                >
                  Contar los detalles <ArrowDown className="h-4 w-4" />
                </a>
              </div>
            </fieldset>
          </div>
        </section>

        {/* El formulario es el mensaje que va a mandar. */}
        <section id="nota" className="scroll-mt-16 bg-naranja">
          <div className="mx-auto grid max-w-6xl items-start gap-x-12 gap-y-9 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[1.6fr_1fr] lg:py-16">
            <div
              ref={hoja}
              className="rounded-2xl bg-white p-5 shadow-[0_18px_40px_rgb(15_34_54/0.3)] sm:p-9"
            >
              <h2 className="mb-6 font-display text-[1.7rem] font-extrabold leading-tight tracking-tight sm:text-4xl">
                Escríbenos aquí y te ayudamos
              </h2>
              <div className="space-y-4 text-xl sm:text-2xl">
                <p className="flex items-baseline gap-2">
                  <span className="shrink-0">Hola, soy</span>
                  <input
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    aria-label="Tu nombre"
                    placeholder="tu nombre"
                    autoComplete="name"
                    maxLength={80}
                    pattern=".*\S.*"
                    required
                    className={`${RENGLON} min-w-0 flex-1 py-2`}
                  />
                </p>
                <p className="flex items-baseline gap-2">
                  <span className="shrink-0">Mi equipo es</span>
                  <input
                    value={equipo}
                    onChange={(e) => setEquipo(e.target.value)}
                    aria-label="Marca y modelo (opcional)"
                    placeholder="marca y modelo"
                    maxLength={100}
                    className={`${RENGLON} min-w-0 flex-1 py-2`}
                  />
                </p>
                <div className="flex items-center justify-between gap-4">
                  <p className="leading-snug">
                    El problema:{' '}
                    {problema ? (
                      <strong
                        key={problema.id}
                        className="aparece inline-block font-display text-naranja-oscuro"
                      >
                        {problema.titulo.toLowerCase()}
                      </strong>
                    ) : (
                      <span className="text-slate-500">elígelo arriba</span>
                    )}
                  </p>
                  <LaptopChica falla={id} arreglada={arreglada} />
                </div>
              </div>
              <textarea
                value={detalle}
                onChange={(e) => setDetalle(e.target.value)}
                aria-label="Qué pasa y desde cuándo"
                placeholder="Cuéntanos qué pasa y desde cuándo"
                rows={3}
                maxLength={800}
                required
                className={`${RENGLON} mt-3 w-full resize-y py-2 text-xl leading-relaxed sm:text-2xl`}
              />
              <button
                type="submit"
                id="mandar"
                className="brillo mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-naranja-oscuro px-8 py-4 text-lg font-semibold text-white transition hover:bg-marino"
              >
                <MessageCircle className="h-5 w-5" /> Mandar por WhatsApp
              </button>
              <p className="mt-3 text-slate-600">
                {mandado ? (
                  <>
                    ¿No se abrió WhatsApp?{' '}
                    <a
                      href={liga}
                      className="font-semibold text-marino underline underline-offset-4"
                    >
                      Ábrelo aquí
                    </a>
                  </>
                ) : (
                  'Se abre el chat con este mensaje ya escrito. Solo falta que lo envíes.'
                )}
              </p>
            </div>

            <aside aria-live="polite" className="text-marino-profundo lg:pt-9">
              {problema ? (
                <div key={problema.id}>
                  <h2 className="font-display text-2xl font-extrabold">Mientras te contestamos</h2>
                  <ul className="mt-4 space-y-3">
                    {problema.consejos.map((c, i) => (
                      <li
                        key={c}
                        className="entra border-l-4 border-marino-profundo/40 pl-4 text-lg font-semibold leading-snug"
                        style={{ animationDelay: `${100 + i * 90}ms` }}
                      >
                        {c}
                      </li>
                    ))}
                    {problema.cuidado && (
                      <li
                        className="entra rounded-lg bg-marino-profundo px-4 py-3 text-lg font-bold leading-snug text-white"
                        style={{ animationDelay: '400ms' }}
                      >
                        {problema.cuidado}
                      </li>
                    )}
                  </ul>
                </div>
              ) : (
                <p className="text-lg font-semibold leading-snug">
                  Cuando elijas la falla, aquí salen cosas que puedes probar mientras te
                  contestamos.
                </p>
              )}
            </aside>
          </div>
        </section>
      </form>

      <section id="teamviewer" className="scroll-mt-16 bg-marino text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <h2 className="max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Con TeamViewer lo arreglamos sin que salgas de tu casa
          </h2>
          <p className="mt-3 max-w-2xl text-lg text-white/85">
            Es un programa que nos deja ver tu pantalla y mover tu mouse por internet, con tu
            permiso. Lo que hacemos aquí pasa allá.
          </p>
          <div className="revela mt-10">
            <DosPantallas />
          </div>

          <ol className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-6">
            {PASOS_REMOTO.map(([titulo, texto], i) => (
              <li key={titulo} className="revela" style={{ transitionDelay: `${i * 90}ms` }}>
                <span className="font-display text-4xl font-extrabold leading-none text-naranja">
                  {i + 1}
                </span>
                <p className="mt-2 font-display text-lg font-bold leading-snug">{titulo}</p>
                <p className="mt-1.5 leading-snug text-white/80">{texto}</p>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={TEAMVIEWER_WINDOWS}
              className="flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-marino transition hover:bg-acero-claro"
            >
              <Download className="h-5 w-5" /> TeamViewer para Windows
            </a>
            <a href={TEAMVIEWER_MAC} className="py-2 font-semibold underline underline-offset-4">
              Para Mac
            </a>
            <a
              href={urlWhatsApp(
                NUMERO_SOPORTE,
                '¡Hola! Quiero ayuda a distancia con TeamViewer. ¿A qué hora nos podemos conectar?'
              )}
              target="_blank"
              rel="noreferrer"
              className="py-2 font-semibold underline underline-offset-4"
            >
              Pedir conexión por WhatsApp
            </a>
          </div>
          <div className="mt-10 grid gap-x-10 gap-y-5 border-t border-white/20 pt-6 text-white/85 sm:grid-cols-2">
            <p>
              <strong className="text-white">Sirve para</strong> programas, virus, lentitud,
              impresoras y configuración. Si no enciende, no tiene internet o hay una pieza dañada,
              hay que traerla al taller.
            </p>
            <p className="flex gap-3">
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-naranja" />
              <span>
                <strong className="text-white">No le des tu ID ni tu contraseña</strong> a nadie que
                te llame sin que tú lo hayas pedido. Nunca te pediremos claves del banco.
              </span>
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {catalogo && catalogo.servicios.length > 0 && (
          <section className="revela py-14 lg:py-20">
            <h2 className="font-display text-xl font-extrabold">
              En el taller también hacemos esto. Toca uno y pregúntanos.
            </h2>
            <ul className="mt-5 flex flex-wrap items-baseline gap-x-3 font-display text-xl font-bold leading-tight sm:gap-x-4 sm:text-3xl">
              {catalogo.servicios.map((s, i) => (
                <li key={s.id} className="flex items-baseline gap-x-3 sm:gap-x-4">
                  <a
                    href={urlWhatsApp(
                      NUMERO_SOPORTE,
                      `¡Hola! Quiero información del servicio: ${s.nombre}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2 text-marino decoration-naranja decoration-[3px] underline-offset-8 transition hover:text-naranja-oscuro hover:underline"
                  >
                    {s.nombre}
                  </a>
                  {i < catalogo.servicios.length - 1 && (
                    <span aria-hidden className="hidden text-naranja sm:inline">
                      /
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {enVenta.length > 0 && (
          <section className="revela border-t-2 border-marino/15 py-14 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <h2 className="max-w-xl font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                ¿Ya no conviene repararla? Llévate otra.
              </h2>
              <a
                href={CATALOGO}
                className="group flex items-center gap-2 py-2 text-lg font-semibold underline decoration-naranja decoration-2 underline-offset-8 hover:text-naranja-oscuro"
              >
                Ver todo el catálogo
                <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
              </a>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-4">
              {enVenta.map((p) => (
                <a
                  key={p.id}
                  href={`${CATALOGO}#/p/${encodeURIComponent(p.id)}`}
                  className="group flex flex-col"
                >
                  <span className="block overflow-hidden rounded-xl">
                    <ImagenProducto p={p} />
                  </span>
                  <span className="mt-3 font-display text-base font-bold leading-snug group-hover:text-naranja-oscuro">
                    {nombreProducto(p)}
                  </span>
                  <Precio precio={p.precio} />
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="bg-marino-profundo text-white/85">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <img src="../logo-oscuro.png" alt="Soluciones en tu Negocio" className="h-11 w-auto" />
          <a href={CATALOGO} className="font-semibold underline-offset-4 hover:underline">
            Ver catálogo
          </a>
        </div>
      </footer>
    </div>
  )
}
