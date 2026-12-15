import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Bug,
  Download,
  Gauge,
  Laptop,
  Lightbulb,
  type LucideIcon,
  MessageCircle,
  MonitorSmartphone,
  PowerOff,
  TriangleAlert,
  Wifi,
  MessageCircleQuestion
} from 'lucide-react'
import { iconoServicio, ImagenProducto, Precio } from '../componentes'
import { fotosDe, nombreProducto, numeroWhatsApp, urlWhatsApp } from '../logica'
import { useCatalogo } from '../useCatalogo'
import { mensajeSoporte, PROBLEMAS, type IdProblema } from './problemas'

const CATALOGO = '../'
/** Descarga oficial de TeamViewer QuickSupport (se abre sin instalarse). */
const TEAMVIEWER_WINDOWS = 'https://download.teamviewer.com/download/TeamViewerQS.exe'
const TEAMVIEWER_MAC = 'https://download.teamviewer.com/download/TeamViewerQS.dmg'

const PASOS_REMOTO: [string, string][] = [
  ['Escríbenos por WhatsApp', 'Dinos qué necesitas y acordamos a qué hora conectarnos.'],
  [
    'Descarga y abre TeamViewer',
    'Usa el botón de aquí. Es la versión QuickSupport, que se abre sin instalarse.'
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
/** Si los datos del negocio no cargan, el soporte sigue funcionando. */
const NUMERO_RESPALDO = '526861670071'

const ICONOS: Record<IdProblema, LucideIcon> = {
  lenta: Gauge,
  enciende: PowerOff,
  internet: Wifi,
  virus: Bug,
  piezas: MonitorSmartphone,
  otra: MessageCircleQuestion
}

const CAMPO =
  'mt-1.5 w-full rounded-xl border border-slate-400 bg-white px-3.5 py-3 text-base text-marino outline-none transition focus:border-acero focus:ring-2 focus:ring-acero/30'

export default function Soporte() {
  const { catalogo } = useCatalogo()
  const [id, setId] = useState<IdProblema | null>(null)
  const [nombre, setNombre] = useState('')
  const [equipo, setEquipo] = useState('')
  const [detalle, setDetalle] = useState('')
  const problema = PROBLEMAS.find((p) => p.id === id) ?? null
  const numero = numeroWhatsApp(catalogo?.negocio.telefono ?? '') || NUMERO_RESPALDO
  const total = catalogo?.productos.length ?? 0
  const enVenta = (catalogo?.productos ?? []).filter((p) => fotosDe(p).length > 0).slice(0, 4)

  function enviar(e: FormEvent): void {
    e.preventDefault()
    if (!problema) return
    location.href = urlWhatsApp(
      numero,
      mensajeSoporte({ problema: problema.titulo, nombre, equipo, detalle })
    )
  }

  return (
    <div className="min-h-screen">
      <header className="vidrio-barra sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <img src="../logo.png" alt="Soluciones en tu Negocio" className="h-9 w-auto sm:h-11" />
          <a
            href={CATALOGO}
            className="flex items-center gap-2 rounded-full bg-marino px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-acero"
          >
            <Laptop className="h-4 w-4" /> Ver catálogo
          </a>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-br from-marino-profundo via-marino to-acero text-white">
        <div className="cuadricula absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-10 sm:px-6 sm:pb-32 sm:pt-14">
          <h1 className="max-w-2xl font-display text-[2.1rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            ¿Qué le pasa a tu equipo?
          </h1>
          <p className="mt-3 max-w-xl text-base text-white/85 sm:text-lg">
            Elige el problema, cuéntanos un poco y seguimos por WhatsApp. Muchas fallas se arreglan{' '}
            <a href="#teamviewer" className="font-semibold text-white underline underline-offset-4">
              a distancia con TeamViewer
            </a>
            .
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="relative -mt-20 grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
          <form
            onSubmit={enviar}
            className="rounded-3xl bg-white p-5 shadow-xl shadow-marino/15 sm:p-8"
          >
            <fieldset>
              <legend className="font-display text-lg font-extrabold">Elige el problema</legend>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {PROBLEMAS.map((p) => {
                  const Icono = ICONOS[p.id]
                  const activo = p.id === id
                  return (
                    <label
                      key={p.id}
                      className={`flex min-h-24 cursor-pointer flex-col justify-between gap-2 rounded-2xl border-2 p-3.5 text-sm font-semibold leading-tight transition has-focus-visible:ring-4 has-focus-visible:ring-acero/40 ${
                        activo
                          ? 'border-naranja bg-naranja/10'
                          : 'border-marino/10 bg-fondo hover:border-acero/50'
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
                      <Icono className={`h-6 w-6 ${activo ? 'text-naranja-oscuro' : 'text-acero'}`} />
                      {p.titulo}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            {problema && (
              <div key={problema.id} className="mt-4 lg:hidden">
                <Consejos problema={problema} />
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Tu nombre
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  autoComplete="name"
                  maxLength={80}
                  pattern=".*\S.*"
                  required
                  className={CAMPO}
                />
              </label>
              <label className="text-sm font-semibold">
                Marca y modelo <span className="font-normal text-slate-500">(opcional)</span>
                <input
                  value={equipo}
                  onChange={(e) => setEquipo(e.target.value)}
                  maxLength={100}
                  className={CAMPO}
                />
              </label>
            </div>
            <label className="mt-4 block text-sm font-semibold">
              ¿Qué pasa y desde cuándo?
              <textarea
                value={detalle}
                onChange={(e) => setDetalle(e.target.value)}
                rows={4}
                maxLength={800}
                required
                className={`${CAMPO} resize-y`}
              />
            </label>
            <button
              type="submit"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-naranja-oscuro px-6 py-4 font-semibold text-white shadow-lg shadow-naranja/25 transition hover:bg-marino"
            >
              <MessageCircle className="h-5 w-5" /> Continuar en WhatsApp
            </button>
            <p className="mt-3 text-center text-sm text-slate-500">
              Se abre el chat con tu mensaje escrito. Solo falta que lo envíes.
            </p>
          </form>

          <aside className="hidden lg:block" aria-live="polite">
            {problema ? (
              <div key={problema.id} className="aparece rounded-3xl bg-white p-2 shadow-xl shadow-marino/15">
                <Consejos problema={problema} />
              </div>
            ) : (
              <a
                href={CATALOGO}
                className="group block rounded-3xl bg-white p-6 shadow-xl shadow-marino/15"
              >
                <Laptop className="h-7 w-7 text-naranja" />
                <p className="mt-4 font-display text-xl font-extrabold leading-tight">
                  ¿Buscas otro equipo?
                </p>
                <p className="mt-1.5 text-slate-600">
                  {total > 0
                    ? `Tenemos ${total} equipos disponibles, con fotos y precio.`
                    : 'Mira los equipos disponibles, con fotos y precio.'}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-naranja-oscuro">
                  Ver catálogo
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </a>
            )}
          </aside>
        </div>

        <section id="teamviewer" className="mt-14 scroll-mt-28">
          <div className="titulo-seccion">
            <h2 className="font-display text-2xl tracking-tight sm:text-3xl">
              Ayuda a distancia con TeamViewer
            </h2>
            <p className="mt-1 max-w-2xl text-slate-600">
              TeamViewer es un programa que nos deja ver y controlar tu computadora por internet,
              con tu permiso, para arreglarla sin que la traigas.
            </p>
          </div>
          <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
            <ol>
              {PASOS_REMOTO.map(([titulo, texto], i) => (
                <li key={titulo} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < PASOS_REMOTO.length - 1 && (
                    <span className="absolute bottom-0 left-[1.1rem] top-9 w-0.5 bg-marino/15" />
                  )}
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marino font-display text-sm font-extrabold text-white">
                    {i + 1}
                  </span>
                  <div className="pt-1">
                    <p className="font-display font-bold">{titulo}</p>
                    <p className="mt-0.5 max-w-xl text-slate-600">{texto}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="rounded-3xl bg-white p-6 shadow-lg shadow-marino/10">
              <a
                href={TEAMVIEWER_WINDOWS}
                className="flex items-center justify-center gap-2 rounded-full bg-marino px-5 py-3.5 font-semibold text-white transition hover:bg-acero"
              >
                <Download className="h-5 w-5" /> TeamViewer para Windows
              </a>
              <p className="mt-2 text-center text-sm">
                <a href={TEAMVIEWER_MAC} className="font-semibold text-marino underline underline-offset-4">
                  Descargar para Mac
                </a>
              </p>
              <a
                href={urlWhatsApp(
                  numero,
                  '¡Hola! Quiero ayuda a distancia con TeamViewer. ¿A qué hora nos podemos conectar?'
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-4 flex items-center justify-center gap-2 rounded-full border-2 border-marino/20 px-5 py-3 font-semibold transition hover:border-marino"
              >
                <MessageCircle className="h-5 w-5" /> Pedir conexión
              </a>
              <p className="mt-5 text-[15px] leading-snug text-slate-700">
                <strong>Sirve para:</strong> programas, virus, lentitud, impresoras y
                configuración. Si no enciende, no tiene internet o hay una pieza dañada, hay que
                traerla al taller.
              </p>
              <p className="mt-4 flex gap-2 rounded-xl bg-amber-100 p-3 text-sm font-semibold leading-snug text-amber-950">
                <TriangleAlert className="h-5 w-5 shrink-0" /> No le des tu ID ni tu contraseña a
                nadie que te llame sin que tú lo hayas pedido. Nunca te pediremos claves del banco.
              </p>
            </div>
          </div>
        </section>

        {enVenta.length > 0 && (
          <section className="mt-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="titulo-seccion">
                <h2 className="font-display text-2xl tracking-tight sm:text-3xl">
                  Equipos en venta
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Por si te conviene más cambiar que reparar.
                </p>
              </div>
              <a
                href={CATALOGO}
                className="flex items-center gap-1.5 rounded-full bg-marino px-5 py-3 text-sm font-semibold text-white transition hover:bg-acero"
              >
                Ver los {total} equipos <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {enVenta.map((p) => (
                <a
                  key={p.id}
                  href={`${CATALOGO}#/p/${encodeURIComponent(p.id)}`}
                  className="vidrio tarjeta group flex flex-col overflow-hidden rounded-2xl"
                >
                  <ImagenProducto p={p} />
                  <span className="flex flex-1 flex-col justify-between gap-3 p-3.5">
                    <span className="line-clamp-2 font-display text-sm font-bold leading-snug">
                      {nombreProducto(p)}
                    </span>
                    <Precio precio={p.precio} />
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}

        {catalogo && catalogo.servicios.length > 0 && (
          <section className="mt-14">
            <div className="titulo-seccion">
              <h2 className="font-display text-2xl tracking-tight sm:text-3xl">
                Lo que hacemos en el taller
              </h2>
              <p className="mt-1 text-sm text-slate-600">Toca uno para preguntar por WhatsApp.</p>
            </div>
            <ul className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {catalogo.servicios.map((s) => {
                const Icono = iconoServicio(s.nombre)
                return (
                  <li key={s.id} className="border-b border-marino/10">
                    <a
                      href={urlWhatsApp(numero, `¡Hola! Quiero información del servicio: ${s.nombre}.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 py-3.5 text-[15px] font-semibold leading-snug transition hover:text-naranja-oscuro"
                    >
                      <Icono className="h-5 w-5 shrink-0 text-acero" /> {s.nombre}
                    </a>
                  </li>
                )
              })}
            </ul>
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

function Consejos({ problema }: { problema: (typeof PROBLEMAS)[number] }) {
  return (
    <div className="rounded-2xl bg-fondo p-5">
      <p className="flex items-center gap-2 font-display font-extrabold">
        <Lightbulb className="h-5 w-5 text-naranja" /> Mientras te contestamos
      </p>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-snug text-slate-700 marker:text-naranja">
        {problema.consejos.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      {problema.cuidado && (
        <p className="mt-4 flex gap-2 rounded-xl bg-amber-100 p-3 text-sm font-semibold leading-snug text-amber-950">
          <TriangleAlert className="h-5 w-5 shrink-0" /> {problema.cuidado}
        </p>
      )}
    </div>
  )
}
