import { createContext, useContext, useState } from 'react'
import { useAuthStore } from '../lib/store/auth'

export const ROLES = [
  {
    id: 'importador',
    label: 'Importador / Exportador',
    description: 'Gestiona tus embarques, citas y expedientes de importación.',
    color: '#2563EB',
    cta: 'Nuevo Expediente',
    menu: ['/', '/expedientes', '/citas', '/sidunea', '/dua'],
    kpis: [
      { title: 'Expedientes activos',    count: 12,   progress: 2,  message: 'este mes' },
      { title: 'Próximas citas',         count: 3,    progress: 1,  message: 'próximos 7 días' },
      { title: 'Almacenes conectados',   count: 5,    progress: 0,  message: 'operadores activos' },
      { title: 'Agentes disponibles',    count: 8,    progress: 3,  message: 'en red AGD' },
    ],
  },
  {
    id: 'agente',
    label: 'Agente Aduanal',
    description: 'Administra clientes, declaraciones SIDUNEA y citas TOS.',
    color: '#7C3AED',
    cta: 'Nuevo Cliente',
    menu: ['/', '/expedientes', '/pre-arribo', '/dua', '/citas', '/sidunea'],
    kpis: [
      { title: 'Clientes activos',         count: 24, progress: 5,  message: 'este mes' },
      { title: 'Expedientes pendientes',   count: 7,  progress: -2, message: 'por gestionar' },
      { title: 'Próximas citas',           count: 4,  progress: 1,  message: 'próximos 7 días' },
      { title: 'Declaraciones SIDUNEA',    count: 18, progress: 6,  message: 'en proceso' },
    ],
  },
  {
    id: 'operador',
    label: 'Operador AGD / WMS',
    description: 'Controla el almacén, recepciones y citas de patio.',
    color: '#D97706',
    cta: 'Nueva Recepción',
    menu: ['/', '/pre-arribo', '/citas', '/zona-primaria', '/recepciones', '/ubicaciones', '/facturacion', '/gate-out', '/entregas', '/catalogos'],
    kpis: [
      { title: 'Ocupación almacén',  count: '78%', progress: 5,   message: 'vs semana anterior' },
      { title: 'Recepciones hoy',    count: 11,    progress: 3,   message: 'programadas' },
      { title: 'Citas TOS activas',  count: 6,     progress: 0,   message: 'próximas 24 h' },
      { title: 'Pallets en patio',   count: 342,   progress: -18, message: 'unidades disponibles' },
    ],
  },
  {
    id: 'auditor',
    label: 'Auditor',
    description: 'Monitorea semáforos, alertas y cumplimiento normativo.',
    color: '#16A34A',
    cta: 'Nueva Auditoría',
    menu: ['/', '/expedientes', '/dua', '/recepciones', '/sidunea', '/zona-primaria', '/gate-out', '/auditoria', '/excepciones'],
    kpis: [
      { title: 'Semáforos rojos',        count: 3,  progress: -1, message: 'alertas activas' },
      { title: 'Semáforos verdes',       count: 47, progress: 4,  message: 'operadores conformes' },
      { title: 'Auditorías pendientes',  count: 5,  progress: 0,  message: 'sin revisar' },
      { title: 'Operadores auditados',   count: 50, progress: 2,  message: 'en el sistema' },
    ],
  },
  {
    id: 'superadmin',
    label: 'Super Admin',
    description: 'Acceso completo al sistema AGD Marketplace.',
    color: '#D32323',
    cta: 'Nuevo Usuario',
    menu: ['/', '/expedientes', '/pre-arribo', '/dua', '/citas', '/zona-primaria', '/recepciones', '/ubicaciones', '/facturacion', '/sidunea', '/gate-out', '/entregas', '/auditoria', '/excepciones', '/catalogos'],
    kpis: [
      { title: 'Usuarios registrados',  count: 198,     progress: 12, message: 'este mes' },
      { title: 'Operadores activos',    count: 50,      progress: 3,  message: 'en plataforma' },
      { title: 'Expedientes totales',   count: '1,204', progress: 89, message: 'en el sistema' },
      { title: 'Alertas críticas',      count: 3,       progress: -2, message: 'pendientes' },
    ],
  },
]

const RoleContext = createContext(null)

export function RoleProvider({ children }) {
  const [role, setRoleState] = useState(ROLES[0])

  const setRole = (newRole) => {
    setRoleState(newRole)
    useAuthStore.getState().setRole(newRole.id)
  }

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  )
}

export function useRole() {
  return useContext(RoleContext)
}
