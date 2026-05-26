import { create } from 'zustand'
import { persist } from 'zustand/middleware'

let _nextId = Date.now()

const now = () =>
  new Date().toLocaleString('es-VE', { timeZone: 'America/Caracas' })

export const useNotificationsStore = create(
  persist(
    (set, get) => ({
      items: [],   // { id, tipo, titulo, mensaje, expedienteId, fecha, leida }
      toasts: [],  // { id, tipo, titulo, mensaje, expiresAt }

      push: ({ tipo = 'info', titulo, mensaje, expedienteId = null }) => {
        const id = String(++_nextId)
        const item = { id, tipo, titulo, mensaje, expedienteId, fecha: now(), leida: false }
        set(s => ({
          items: [item, ...s.items].slice(0, 200),
          toasts: [
            ...s.toasts,
            { id, tipo, titulo, mensaje, expiresAt: Date.now() + 5000 },
          ],
        }))
        return id
      },

      marcarLeida: (id) =>
        set(s => ({
          items: s.items.map(i => i.id === id ? { ...i, leida: true } : i),
        })),

      marcarTodasLeidas: () =>
        set(s => ({ items: s.items.map(i => ({ ...i, leida: true })) })),

      dismissToast: (id) =>
        set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),

      purgeExpiredToasts: () =>
        set(s => ({ toasts: s.toasts.filter(t => t.expiresAt > Date.now()) })),

      get sinLeer() { return get().items.filter(i => !i.leida).length },
    }),
    { name: 'agd-notificaciones-v1' }
  )
)
