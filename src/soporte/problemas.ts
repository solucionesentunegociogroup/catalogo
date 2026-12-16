export type IdProblema = 'lenta' | 'enciende' | 'internet' | 'virus' | 'piezas' | 'otra'

export interface Problema {
  id: IdProblema
  titulo: string
  /** Cosas seguras que el cliente puede probar mientras le contestan. */
  consejos: string[]
  /** Cuándo NO seguir usando el equipo. */
  cuidado?: string
}

export const PROBLEMAS: Problema[] = [
  {
    id: 'lenta',
    titulo: 'Está muy lenta',
    consejos: [
      'Guarda tu trabajo y usa «Reiniciar», no solo cerrar la tapa.',
      'Cierra los programas y pestañas que no estés usando.',
      'Revisa que el disco tenga espacio libre.'
    ]
  },
  {
    id: 'enciende',
    titulo: 'No enciende',
    consejos: [
      'Conecta el cargador directo al contacto, sin extensión, y espera 10 minutos.',
      'Mantén presionado el botón de encendido 30 segundos, suéltalo y vuelve a encender.',
      'Fíjate si prende alguna luz o suena algo, y cuéntanoslo.'
    ],
    cuidado: 'Si se mojó o huele a quemado, desconéctala y no intentes encenderla.'
  },
  {
    id: 'internet',
    titulo: 'No hay internet o no imprime',
    consejos: [
      'Revisa si otro equipo o tu celular sí tienen internet en la misma red.',
      'Desconecta el módem 30 segundos y vuelve a conectarlo.',
      'Si es la impresora, apágala y enciéndela, y revisa que tenga papel.'
    ]
  },
  {
    id: 'virus',
    titulo: 'Tiene virus o falla un programa',
    consejos: [
      'Si sale un aviso con un teléfono, no llames ni pagues nada.',
      'No escribas contraseñas ni entres a tu banco en ese equipo.',
      'Si crees que es un virus, desconéctala de internet.'
    ]
  },
  {
    id: 'piezas',
    titulo: 'Se dañó la pantalla, el teclado o la batería',
    consejos: [
      'Si la pantalla no da imagen, prueba conectarla a una tele o monitor.',
      'No uses líquidos para limpiar el teclado.',
      'Ten a la mano el modelo: viene en la etiqueta de abajo.'
    ],
    cuidado: 'Si la batería está inflada, apaga el equipo y no lo cargues ni lo presiones.'
  },
  {
    id: 'otra',
    titulo: 'Es otra cosa',
    consejos: [
      'Anota el mensaje de error tal como aparece, o tómale una foto.',
      'Recuerda desde cuándo pasa y qué cambió antes.',
      'La foto la puedes mandar en el mismo chat de WhatsApp.'
    ]
  }
]

export function mensajeSoporte(d: {
  problema: string
  nombre: string
  equipo: string
  detalle: string
}): string {
  const equipo = d.equipo.trim()
  return [
    '¡Hola! Necesito soporte técnico.',
    `Nombre: ${d.nombre.trim()}`,
    `Problema: ${d.problema}`,
    equipo && `Equipo: ${equipo}`,
    `Detalle: ${d.detalle.trim()}`
  ]
    .filter(Boolean)
    .join('\n')
}
