import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ── Genera 720 ubicaciones: 3 zonas × 10 racks × 3 niveles × 8 posiciones ────
function generarUbicaciones() {
  const ubicaciones = []
  for (const zona of ['A', 'B', 'C']) {
    for (let rack = 1; rack <= 10; rack++) {
      for (let nivel = 1; nivel <= 3; nivel++) {
        for (let pos = 1; pos <= 8; pos++) {
          ubicaciones.push({
            codigo: `${zona}-${String(rack).padStart(2, '0')}-${nivel}-${String(pos).padStart(2, '0')}`,
            zona, rack, nivel, pos,
            ocupado: false,
            expedienteId: null,
            contenedor: null,
            fechaAsignacion: null,
          })
        }
      }
    }
  }
  return ubicaciones
}

export const useUbicacionesStore = create(
  persist(
    (set, get) => ({
      ubicaciones: generarUbicaciones(),

      asignar: (codigo, expedienteId, contenedor = null) => {
        set(state => ({
          ubicaciones: state.ubicaciones.map(u =>
            u.codigo === codigo
              ? { ...u, ocupado: true, expedienteId, contenedor, fechaAsignacion: new Date().toISOString() }
              : u
          ),
        }))
      },

      liberar: (codigo) => {
        set(state => ({
          ubicaciones: state.ubicaciones.map(u =>
            u.codigo === codigo
              ? { ...u, ocupado: false, expedienteId: null, contenedor: null, fechaAsignacion: null }
              : u
          ),
        }))
      },

      liberarPorExpediente: (expedienteId) => {
        set(state => ({
          ubicaciones: state.ubicaciones.map(u =>
            u.expedienteId === expedienteId
              ? { ...u, ocupado: false, expedienteId: null, contenedor: null, fechaAsignacion: null }
              : u
          ),
        }))
      },

      porExpediente: (expedienteId) =>
        get().ubicaciones.filter(u => u.expedienteId === expedienteId),

      libres: () => get().ubicaciones.filter(u => !u.ocupado),

      ocupacion: () => {
        const total   = get().ubicaciones.length
        const ocupadas = get().ubicaciones.filter(u => u.ocupado).length
        return { total, ocupadas, libres: total - ocupadas, porcentaje: (ocupadas / total) * 100 }
      },

      reset: () => set({ ubicaciones: generarUbicaciones() }),
    }),
    { name: 'agd-ubicaciones-v1' }
  )
)
