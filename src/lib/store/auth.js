import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const PERMISSIONS_MATRIX = {
  importador: ['expediente:read', 'expediente:create', 'cita:read', 'cotizacion:request', 'bl:upload', 'dua:read', 'entrega:firmar'],
  agente:     ['expediente:read', 'expediente:create', 'sidunea:transcribe', 'psal:emit', 'cita:read', 'bl:upload', 'manifiesto:create', 'dua:create', 'dua:read', 'zona_primaria:read'],
  operador:   ['expediente:read', 'cita:manage', 'cita:read', 'recepcion:create', 'gateIn:register', 'psal:emit', 'wms:manage', 'manifiesto:create', 'dua:read', 'zona_primaria:read', 'ubicacion:asignar', 'ubicacion:liberar', 'factura:emitir', 'entrega:registrar'],
  auditor:    ['expediente:read', 'audit:review', 'softlock:liberar', 'semaforo:override', 'cita:read', 'dua:read', 'zona_primaria:read', 'abandono:liberar', 'factura:anular'],
  superadmin: ['*'],
}

// Usuarios de demostración (sin backend — solo frontend)
const MOCK_USERS = [
  { id: 1, nombre: 'Ana García',     email: 'importador@agd.ve', password: 'agd123', roleId: 'importador' },
  { id: 2, nombre: 'Carlos López',   email: 'agente@agd.ve',     password: 'agd123', roleId: 'agente'     },
  { id: 3, nombre: 'María Torres',   email: 'operador@agd.ve',   password: 'agd123', roleId: 'operador'   },
  { id: 4, nombre: 'Luis Ramírez',   email: 'auditor@agd.ve',    password: 'agd123', roleId: 'auditor'    },
  { id: 5, nombre: 'Admin Sistema',  email: 'admin@agd.ve',      password: 'agd123', roleId: 'superadmin' },
]

export const useAuthStore = create(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      roleId: 'importador',

      login: (email, password) => {
        const found = MOCK_USERS.find(
          u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        )
        if (!found) return { ok: false, error: 'Credenciales incorrectas' }
        const { password: _pw, ...userSafe } = found
        set({ isAuthenticated: true, user: userSafe, roleId: found.roleId })
        return { ok: true }
      },

      logout: () => set({ isAuthenticated: false, user: null, roleId: 'importador' }),

      register: (nombre, email, password, roleId) => {
        // Simula registro: guarda en memoria de sesión y autentica
        const newUser = { id: Date.now(), nombre, email, roleId }
        set({ isAuthenticated: true, user: newUser, roleId })
        return { ok: true }
      },

      setRole: (roleId) => set({ roleId }),

      can: (permission) => {
        const perms = PERMISSIONS_MATRIX[get().roleId] ?? []
        return perms.includes('*') || perms.includes(permission)
      },
    }),
    { name: 'agd-auth-v1' }
  )
)

