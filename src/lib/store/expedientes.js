import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_EXPEDIENTES, MOCK_CITAS } from '../mock-data'
import { computeAud } from '../fur/aud-motor'

const TRANSICIONES_VALIDAS = {
  pre_arribo:       ['manifestado'],
  manifestado:      ['abierto'],
  abierto:          ['cita_tos'],
  cita_tos:         ['arribo'],
  arribo:           ['descargado'],
  descargado:       ['en_zona_primaria'],
  en_zona_primaria: ['gate_in'],
  gate_in:          ['recepcion_wms'],
  recepcion_wms:    ['ubicado', 'soft_lock'],
  ubicado:          ['verificado'],
  soft_lock:        ['recepcion_wms'],
  verificado:       ['memorizado'],
  memorizado:       ['facturado'],
  facturado:        ['pase_salida'],
  pase_salida:      ['gate_out'],
  gate_out:         ['entregado'],
  entregado:        ['cerrado'],
  cerrado:          [],
}

function canTransition(from, to) {
  return (TRANSICIONES_VALIDAS[from] ?? []).includes(to)
}

// Estado inicial derivado de los datos mock
const ESTADO_INICIAL = {
  'EXP-2026-001': 'memorizado',
  'EXP-2026-002': 'recepcion_wms',
  'EXP-2026-003': 'soft_lock',
  'EXP-2026-004': 'gate_in',
  'EXP-2026-005': 'verificado',
  'EXP-2026-006': 'pase_salida',
}

const CITA_INICIAL = {
  'EXP-2026-001': 'TOS-2026-001',
  'EXP-2026-002': 'TOS-2026-002',
  'EXP-2026-003': 'TOS-2026-004',
  'EXP-2026-004': 'TOS-2026-003',
  'EXP-2026-005': 'TOS-2026-005',
  'EXP-2026-006': 'TOS-2026-006',
}

// Datos precargados para demo — WMS + SIDUNEA + AUD ──────────────────────────
const WMS_INICIAL = {
  'EXP-2026-001': { pesoRecibido: 24520, bultos: 12, operador: 'J. Rodríguez', tipoCarga: 'carga_general', observaciones: 'Sin novedad', romana1: '24520', romana2: '24518' },
  'EXP-2026-002': { pesoRecibido: 7950,  bultos: 5,  operador: 'M. Torres',    tipoCarga: 'carga_general', observaciones: 'Diferencia de peso detectada', romana1: '7950', romana2: '7952' },
  'EXP-2026-005': { pesoRecibido: 11180, bultos: 9,  operador: 'J. Rodríguez', tipoCarga: 'contenedor_20', observaciones: 'Sin novedad', romana1: '11180', romana2: '11185' },
  'EXP-2026-006': { pesoRecibido: 63000, bultos: 28, operador: 'C. Vargas',    tipoCarga: 'contenedor_40', observaciones: 'Carga industrial completa', romana1: '63000', romana2: '62998' },
}

const SIDUNEA_INICIAL = {
  'EXP-2026-001': { nroDeclaracion: '2026-05-10891', fechaDeclaracion: '2026-05-20', pesoDeclarado: 24500, bultos: 12, valorCIF: 48000, regimen: '01', partidaArancelaria: '8471.30.00', paisOrigen: 'CN' },
  'EXP-2026-005': { nroDeclaracion: '2026-05-11382', fechaDeclaracion: '2026-05-24', pesoDeclarado: 11200, bultos: 9,  valorCIF: 22500, regimen: '01', partidaArancelaria: '6205.20.00', paisOrigen: 'BR' },
  'EXP-2026-006': { nroDeclaracion: '2026-05-10244', fechaDeclaracion: '2026-05-16', pesoDeclarado: 63000, bultos: 28, valorCIF: 185000, regimen: '01', partidaArancelaria: '2711.12.00', paisOrigen: 'US' },
}

const semilla = () =>
  MOCK_EXPEDIENTES.map(e => {
    const recepcionWMS = WMS_INICIAL[e.id] ?? null
    const siduneaData  = SIDUNEA_INICIAL[e.id] ?? null

    let audResult = null
    if (recepcionWMS && siduneaData) {
      audResult = computeAud({
        declaradoKg:     Number(siduneaData.pesoDeclarado),
        recibidoKg:      Number(recepcionWMS.pesoRecibido),
        declaradoBultos: Number(siduneaData.bultos),
        recibidoBultos:  Number(recepcionWMS.bultos),
      })
    } else if (recepcionWMS) {
      audResult = computeAud({
        declaradoKg:     Number(e.pesoKg),
        recibidoKg:      Number(recepcionWMS.pesoRecibido),
        declaradoBultos: Math.round(e.m3 / 5),
        recibidoBultos:  Number(recepcionWMS.bultos),
      })
    }

    const memorizacionNro = e.id === 'EXP-2026-001' ? `MEM-2026-${e.id.slice(-3)}001` : e.id === 'EXP-2026-006' ? 'MEM-2026-100001' : null
    const psalFecha       = e.id === 'EXP-2026-006' ? '25/05/2026, 11:00:00' : null

    return {
      ...e,
      estado:         ESTADO_INICIAL[e.id] ?? 'abierto',
      citaId:         CITA_INICIAL[e.id] ?? null,
      recepcionWMS,
      siduneaData,
      audResult,
      semaforo:       audResult?.semaforo ?? e.semaforo,
      memorizacionNro,
      memorizadoEn:   memorizacionNro ? '23/05/2026, 09:00:00' : null,
      psalFecha,
    }
  })

const now = () =>
  new Date().toLocaleString('es-VE', { timeZone: 'America/Caracas' })

function buildEvento(evento, actor, tipo = 'info') {
  return { fecha: now(), evento, actor, tipo }
}

export const useExpedientesStore = create(
  persist(
    (set) => ({
      expedientes: semilla(),
      citas: MOCK_CITAS,

      // ── Registrar arribo de embarque ─────────────────────────────────────
      registrarArribo: (id, actor = 'Operador AGD') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'arribo')) return e
            return {
              ...e,
              estado: 'arribo',
              eventos: [...(e.eventos ?? []), buildEvento('Arribo de embarque confirmado en puerto', actor, 'info')],
            }
          }),
        }))
      },

      // ── Registrar gate-in ────────────────────────────────────────────────
      registrarGateIn: (id, actor = 'Operador AGD') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'gate_in')) return e
            return {
              ...e,
              estado: 'gate_in',
              eventos: [...(e.eventos ?? []), buildEvento('Gate-In confirmado', actor, 'info')],
            }
          }),
        }))
      },

      // ── Registrar Recepción WMS (dispara FUR-AUD automáticamente) ──────────
      registrarRecepcion: (id, recepcion) => {
        set(state => {
          const exp = state.expedientes.find(e => e.id === id)
          if (!exp) return state

          const declaradoKg     = exp.siduneaData?.pesoDeclarado ?? exp.pesoKg
          const declaradoBultos = exp.siduneaData?.bultos ?? Math.round(exp.m3 / 5)

          const audResult = computeAud({
            declaradoKg,
            recibidoKg:     Number(recepcion.pesoRecibido),
            declaradoBultos,
            recibidoBultos: Number(recepcion.bultos),
          })

          const nuevoEstado = audResult.softLock ? 'soft_lock' : 'recepcion_wms'
          const nuevoEvento = {
            fecha:  now(),
            evento: audResult.softLock
              ? `Soft-lock activado automáticamente (varianza ${(audResult.varianzaPesoPct * 100).toFixed(1)}%)`
              : `Recepción WMS registrada — ${recepcion.pesoRecibido} kg / ${recepcion.bultos} bultos`,
            actor: recepcion.operador,
            tipo:  audResult.softLock ? 'error' : audResult.semaforo === 'amarillo' ? 'warning' : 'success',
          }

          return {
            expedientes: state.expedientes.map(e =>
              e.id === id
                ? {
                  ...e,
                  recepcionWMS: recepcion,
                  audResult,
                  semaforo: audResult.semaforo,
                  estado: canTransition(e.estado, nuevoEstado) ? nuevoEstado : e.estado,
                  eventos: [
                    ...(e.eventos ?? []),
                    ...(e.estado === 'cita_tos' ? [buildEvento('Gate-In confirmado automáticamente por recepción', recepcion.operador, 'info')] : []),
                    nuevoEvento,
                  ],
                }
                : e
            ),
          }
        })
      },

      // ── Registrar transcripción SIDUNEA (re-corre AUD si ya hay WMS) ───────
      registrarSidunea: (id, data) => {
        set(state => {
          const exp = state.expedientes.find(e => e.id === id)
          if (!exp) return state

          const nuevoEvento = {
            fecha:  now(),
            evento: `Declaración SIDUNEA transcrita — Nro. ${data.nroDeclaracion}`,
            actor:  'Agente Aduanal',
            tipo:   'info',
          }

          let audResult = exp.audResult
          if (exp.recepcionWMS) {
            audResult = computeAud({
              declaradoKg:     Number(data.pesoDeclarado),
              recibidoKg:      Number(exp.recepcionWMS.pesoRecibido),
              declaradoBultos: Number(data.bultos),
              recibidoBultos:  Number(exp.recepcionWMS.bultos),
            })
          }

          return {
            expedientes: state.expedientes.map(e =>
              e.id === id
                ? {
                  ...e,
                  siduneaData: data,
                  audResult,
                  semaforo: audResult?.semaforo ?? e.semaforo,
                  eventos: [...(e.eventos ?? []), nuevoEvento],
                }
                : e
            ),
          }
        })
      },

      // ── Marcar verificado (bloqueo lógico de edición crítica) ────────────
      marcarVerificado: (id, actor = 'Auditor') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id) return e
            if (!e.recepcionWMS || !e.siduneaData || e.audResult?.softLock) return e
            if (!canTransition(e.estado, 'verificado')) return e
            return {
              ...e,
              estado: 'verificado',
              eventos: [...(e.eventos ?? []), buildEvento('Documento verificado. Campos críticos bloqueados', actor, 'success')],
            }
          }),
        }))
      },

      // ── Memorización SIDUNEA (lock definitivo) ───────────────────────────
      memorizarDocumento: (id, actor = 'Agente Aduanal') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'memorizado')) return e
            return {
              ...e,
              estado: 'memorizado',
              memorizacionNro: `MEM-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
              memorizadoEn: now(),
              eventos: [...(e.eventos ?? []), buildEvento('Memorización ejecutada. Bloqueo definitivo aplicado', actor, 'success')],
            }
          }),
        }))
      },

      // ── Liberar soft-lock (solo auditor) ──────────────────────────────────
      liberarSoftLock: (id, motivo) => {
        set(state => {
          const nuevoEvento = {
            fecha:  now(),
            evento: `Soft-lock liberado por auditor. Motivo: ${motivo}`,
            actor:  'Auditor',
            tipo:   'success',
          }
          return {
            expedientes: state.expedientes.map(e =>
              e.id === id
                ? {
                  ...e,
                  semaforo: 'amarillo',
                  estado: canTransition(e.estado, 'recepcion_wms') ? 'recepcion_wms' : e.estado,
                  audResult: e.audResult ? { ...e.audResult, softLock: false } : null,
                  eventos: [...(e.eventos ?? []), nuevoEvento],
                }
                : e
            ),
          }
        })
      },

      // ── Emitir Pase de Salida (P-SAL) ─────────────────────────────────────
      emitirPsal: (id) => {
        set(state => {
          const nuevoEvento = {
            fecha:  now(),
            evento: 'Pase de Salida (P-SAL) emitido',
            actor:  'Operador',
            tipo:   'success',
          }
          return {
            expedientes: state.expedientes.map(e =>
              e.id === id
                ? {
                  ...e,
                  estado: canTransition(e.estado, 'pase_salida') ? 'pase_salida' : e.estado,
                  psalFecha: now(),
                  semaforo: 'verde',
                  eventos: [...(e.eventos ?? []), nuevoEvento],
                }
                : e
            ),
          }
        })
      },

      // ── Registrar Gate-Out ────────────────────────────────────────────────
      registrarGateOut: (id, actor = 'Operador AGD') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'gate_out')) return e
            return {
              ...e,
              estado: 'gate_out',
              gateOutFecha: now(),
              eventos: [...(e.eventos ?? []), buildEvento('Gate-Out confirmado en garita', actor, 'success')],
            }
          }),
        }))
      },

      // ── Cerrar operación de expediente ────────────────────────────────────
      cerrarExpediente: (id, actor = 'Sistema AGD') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'cerrado')) return e
            return {
              ...e,
              estado: 'cerrado',
              cerradoFecha: now(),
              eventos: [...(e.eventos ?? []), buildEvento('Operación finalizada y expediente cerrado', actor, 'success')],
            }
          }),
        }))
      },

      registrarNotificacion: (id, canal = 'email') => {
        set(state => ({
          expedientes: state.expedientes.map(e =>
            e.id === id
              ? {
                ...e,
                notificaciones: [...(e.notificaciones ?? []), { fecha: now(), canal, estado: 'enviada' }],
                eventos: [...(e.eventos ?? []), buildEvento(`Notificación enviada por ${canal}`, 'Sistema AGD', 'info')],
              }
              : e
          ),
        }))
      },

      // ── Crear Cita TOS ─────────────────────────────────────────────────────
      crearCita: (cita) => {
        const citaId = `TOS-${Date.now()}`
        set(state => {
          const nuevoEvento = {
            fecha:  now(),
            evento: `Cita TOS programada — buque ${cita.buque} el ${cita.fecha} a las ${cita.hora}`,
            actor:  'Operador',
            tipo:   'info',
          }
          return {
            citas: [...state.citas, { ...cita, id: citaId, expediente: cita.expedienteId, estado: 'Pendiente' }],
            expedientes: state.expedientes.map(e =>
              e.id === cita.expedienteId
                ? {
                  ...e,
                  citaId,
                  estado: canTransition(e.estado, 'cita_tos') ? 'cita_tos' : e.estado,
                  eventos: [...(e.eventos ?? []), nuevoEvento],
                }
                : e
            ),
          }
        })
      },

      // ── Registrar Manifiesto / Pre-Arribo ────────────────────────────────
      registrarManifiesto: (manifiesto, actor = 'Agente Aduanal') => {
        const year  = new Date().getFullYear()
        const id    = `EXP-${year}-${String(Date.now()).slice(-3)}`
        const nuevoExp = {
          id,
          estado:    'pre_arribo',
          cliente:   manifiesto.contenedores?.[0]?.consignatario ?? 'Sin consignatario',
          buque:     manifiesto.buque,
          pesoKg:    manifiesto.contenedores?.reduce((s, c) => s + (Number(c.pesoDeclarado) || 0), 0) ?? 0,
          m3:        0,
          semaforo:  'verde',
          manifiesto,
          dua:       null, siduneaData: null, recepcionWMS: null, audResult: null,
          citaId:    null, memorizacionNro: null, memorizadoEn: null,
          psalFecha: null, gateOutFecha: null, cerradoFecha: null,
          ubicacion: null, facturaData: null, entregaData: null,
          fechaIngresoZP: null,
          eventos:   [buildEvento(`Manifiesto ${manifiesto.numeroBL} registrado`, actor, 'info')],
          notificaciones: [],
        }
        set(state => ({ expedientes: [...state.expedientes, nuevoExp] }))
        return id
      },

      // ── Registrar DUA (avanza a manifestado) ─────────────────────────────
      registrarDUA: (id, dua, actor = 'Agente Aduanal') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id) return e
            const siguiente = canTransition(e.estado, 'manifestado') ? 'manifestado' : e.estado
            return {
              ...e,
              dua,
              estado: siguiente,
              eventos: [...(e.eventos ?? []), buildEvento(`DUA ${dua.numeroDUA} registrada`, actor, 'info')],
            }
          }),
        }))
      },

      // ── Confirmar descarga (arribo → descargado) ──────────────────────────
      confirmarDescarga: (id, actor = 'Operador AGD') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'descargado')) return e
            return {
              ...e,
              estado: 'descargado',
              eventos: [...(e.eventos ?? []), buildEvento('Contenedor descargado en zona primaria', actor, 'info')],
            }
          }),
        }))
      },

      // ── Ingresar a zona primaria (descargado → en_zona_primaria) ─────────
      ingresarZonaPrimaria: (id, actor = 'Operador AGD') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'en_zona_primaria')) return e
            return {
              ...e,
              estado: 'en_zona_primaria',
              fechaIngresoZP: now(),
              eventos: [...(e.eventos ?? []), buildEvento('Mercancía ingresada a zona primaria — reloj de abandono activo', actor, 'warning')],
            }
          }),
        }))
      },

      // ── Asignar ubicación física (recepcion_wms → ubicado) ───────────────
      asignarUbicacion: (id, ubicacion, actor = 'Operador WMS') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'ubicado')) return e
            return {
              ...e,
              estado: 'ubicado',
              ubicacion,
              eventos: [...(e.eventos ?? []), buildEvento(`Ubicación asignada: ${ubicacion}`, actor, 'success')],
            }
          }),
        }))
      },

      // ── Emitir factura de almacenaje (memorizado → facturado) ────────────
      emitirFactura: (id, facturaData, actor = 'Operador AGD') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'facturado')) return e
            return {
              ...e,
              estado: 'facturado',
              facturaData,
              eventos: [...(e.eventos ?? []), buildEvento(`Factura emitida — Total USD ${facturaData.total?.toFixed(2)}`, actor, 'success')],
            }
          }),
        }))
      },

      // ── Registrar entrega final (gate_out → entregado) ───────────────────
      registrarEntrega: (id, entregaData, actor = 'Operador AGD') => {
        set(state => ({
          expedientes: state.expedientes.map(e => {
            if (e.id !== id || !canTransition(e.estado, 'entregado')) return e
            return {
              ...e,
              estado: 'entregado',
              entregaData,
              eventos: [...(e.eventos ?? []), buildEvento(`Entrega confirmada — Receptor: ${entregaData.receptor?.nombre}`, actor, 'success')],
            }
          }),
        }))
      },

      // ── Reset a datos semilla ──────────────────────────────────────────────
      reset: () => set({ expedientes: semilla(), citas: MOCK_CITAS }),
    }),
    { name: 'agd-expedientes-v1', version: 1 }
  )
)
