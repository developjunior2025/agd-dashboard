import { AUD_VARIANZA_AMARILLO, AUD_VARIANZA_ROJO } from './catalogs'

/**
 * computeAud — Motor FUR-AUD
 * Compara datos declarados (SIDUNEA) vs. datos físicos recibidos (WMS).
 * @param {{ declaradoKg: number, recibidoKg: number, declaradoBultos: number, recibidoBultos: number }} params
 * @returns {{ semaforo: 'verde'|'amarillo'|'rojo', softLock: boolean, alertas: string[], varianzaPesoPct: number, deltaKg: number, varianzaBultosPct: number, deltaBultos: number }}
 */
export function computeAud({ declaradoKg, recibidoKg, declaradoBultos, recibidoBultos }) {
  const alertas = []

  // Varianza de peso
  const deltaKg = recibidoKg - declaradoKg
  const varianzaPesoPct = declaradoKg > 0 ? Math.abs(deltaKg) / declaradoKg : 0

  // Varianza de bultos
  const deltaBultos = recibidoBultos - declaradoBultos
  const varianzaBultosPct = declaradoBultos > 0 ? Math.abs(deltaBultos) / declaradoBultos : 0

  if (varianzaPesoPct >= AUD_VARIANZA_AMARILLO) {
    alertas.push(
      `Varianza peso: ${(varianzaPesoPct * 100).toFixed(2)}% (${deltaKg > 0 ? '+' : ''}${deltaKg} kg)`
    )
  }
  if (varianzaBultosPct >= AUD_VARIANZA_AMARILLO) {
    alertas.push(
      `Varianza bultos: ${(varianzaBultosPct * 100).toFixed(2)}% (${deltaBultos > 0 ? '+' : ''}${deltaBultos} bultos)`
    )
  }

  const maxVarianza = Math.max(varianzaPesoPct, varianzaBultosPct)
  let semaforo = 'verde'
  let softLock = false

  if (maxVarianza >= AUD_VARIANZA_ROJO) {
    semaforo = 'rojo'
    softLock = true
    alertas.push('SOFT-LOCK ACTIVADO: varianza supera el umbral crítico (8%)')
  } else if (maxVarianza >= AUD_VARIANZA_AMARILLO) {
    semaforo = 'amarillo'
    alertas.push('ALERTA: varianza supera el umbral de atención (3%)')
  }

  return { semaforo, softLock, alertas, varianzaPesoPct, deltaKg, varianzaBultosPct, deltaBultos }
}

/**
 * puedeEmitirPsal — verifica si un expediente está listo para Pase de Salida
 * @param {object} expediente
 * @returns {{ ok: boolean, razon: string|null }}
 */
export function puedeEmitirPsal(expediente) {
  if (!expediente.recepcionWMS)
    return { ok: false, razon: 'No hay recepción WMS registrada' }
  if (!expediente.siduneaData)
    return { ok: false, razon: 'No hay transcripción SIDUNEA registrada' }
  if (expediente.estado !== 'memorizado')
    return { ok: false, razon: 'Debe estar memorizado antes de emitir P-SAL' }
  if (expediente.audResult?.softLock)
    return { ok: false, razon: 'Expediente en soft-lock — libere antes de emitir P-SAL' }
  if (expediente.semaforo === 'rojo')
    return { ok: false, razon: 'Semáforo rojo activo' }
  if (expediente.estado === 'pase_salida')
    return { ok: false, razon: 'Pase de Salida ya fue emitido' }
  return { ok: true, razon: null }
}
