import { describe, expect, it } from 'vitest'
import { mensajeSoporte } from './problemas'

describe('mensajeSoporte', () => {
  const base = { problema: 'No enciende', nombre: ' Ana ', equipo: '', detalle: 'No carga' }
  it('arma el mensaje y omite el equipo si no lo escribió', () => {
    expect(mensajeSoporte(base)).toBe(
      '¡Hola! Necesito soporte técnico.\nNombre: Ana\nProblema: No enciende\nDetalle: No carga'
    )
    expect(mensajeSoporte({ ...base, equipo: 'Dell 5490' })).toContain('\nEquipo: Dell 5490\n')
  })
})
