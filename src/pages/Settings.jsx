import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRole } from '../context/role-context'
import { BookOpen, Plus, Settings2, Users } from 'lucide-react'

const CATALOG_TIPOS = [
  { id: 1, codigo: 'AGD',          nombre: 'Almacén General de Depósito',   activo: true },
  { id: 2, codigo: 'PATIO',        nombre: 'Patio Logístico',               activo: true },
  { id: 3, codigo: 'TRANSPORTE',   nombre: 'Transporte de Carga',           activo: true },
  { id: 4, codigo: 'ZONA_FRANCA',  nombre: 'Zona Franca',                   activo: true },
  { id: 5, codigo: 'ZONA_PRIMARIA',nombre: 'Zona Primaria Aduanera',        activo: true },
  { id: 6, codigo: 'AGENTE',       nombre: 'Agente Aduanal',                activo: true },
]

const CATALOG_SERVICIOS = [
  { id: 1, codigo: 'ALMACENAJE',   nombre: 'Almacenaje general',         unidad: 'm²/día'  },
  { id: 2, codigo: 'DESPACHO',     nombre: 'Despacho de mercancía',      unidad: 'por acto' },
  { id: 3, codigo: 'ROMANA',       nombre: 'Pesaje en romana',           unidad: 'por pesada' },
  { id: 4, codigo: 'PATIO',        nombre: 'Servicio de patio exterior',  unidad: 'TEU/día' },
  { id: 5, codigo: 'FUMIGACION',   nombre: 'Fumigación fitosanitaria',   unidad: 'por lote'  },
  { id: 6, codigo: 'DECONSOLIDAR', nombre: 'Desconsolidación de carga',  unidad: 'por cont.' },
]

const CATALOG_SEMAFOROS = [
  { estado: 'verde',    label: 'Conforme',    condicion: 'Documentos completos y peso dentro del margen ±0.5%',  accion: 'Liberar para despacho' },
  { estado: 'amarillo', label: 'En revisión', condicion: 'Discrepancia detectada o documentos pendientes',       accion: 'Notificar agente y auditor' },
  { estado: 'rojo',     label: 'Bloqueado',   condicion: 'Soft-lock activo o documentos rechazados',             accion: 'Bloquear liberación comercial' },
]

const MOCK_USUARIOS = [
  { id: 'U-001', nombre: 'Carlos Ramos',    rol: 'Agente Aduanal',       estado: 'Activo',    email: 'c.ramos@agd.ve'    },
  { id: 'U-002', nombre: 'Juan Rodríguez',  rol: 'Operador AGD / WMS',   estado: 'Activo',    email: 'j.rodriguez@agd.ve' },
  { id: 'U-003', nombre: 'María Torres',    rol: 'Operador AGD / WMS',   estado: 'Activo',    email: 'm.torres@agd.ve'   },
  { id: 'U-004', nombre: 'Luis Gómez',      rol: 'Agente Aduanal',       estado: 'Activo',    email: 'l.gomez@agd.ve'    },
  { id: 'U-005', nombre: 'Ana Suárez',      rol: 'Importador',           estado: 'Activo',    email: 'a.suarez@agd.ve'   },
  { id: 'U-006', nombre: 'Pedro Castillo',  rol: 'Auditor',              estado: 'Inactivo',  email: 'p.castillo@agd.ve' },
]

const SEMAFORO_DOT = { verde: 'bg-emerald-500', amarillo: 'bg-amber-400', rojo: 'bg-red-500' }
const SEMAFORO_CLS = {
  verde:    'bg-emerald-50 text-emerald-700 border-emerald-200',
  amarillo: 'bg-amber-50 text-amber-700 border-amber-200',
  rojo:     'bg-red-50 text-red-700 border-red-200',
}

function Catalogos() {
  const { role } = useRole()
  const isSuperAdmin = role.id === 'superadmin'
  const [tab, setTab] = useState('tipos')

  const tabs = [
    { key: 'tipos',     label: 'Tipos de operador', icon: BookOpen  },
    { key: 'servicios', label: 'Servicios',          icon: Settings2 },
    { key: 'semaforos', label: 'Reglas semáforo',    icon: Settings2 },
    ...(isSuperAdmin ? [{ key: 'usuarios', label: 'Usuarios', icon: Users }] : []),
  ]

  return (
    <section className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <BookOpen className="text-primary shrink-0" size={22} />
          <div>
            <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--foreground)' }}>
              Catálogos
            </h1>
            <p className="text-sm" style={{ color: 'var(--steel)' }}>
              Parámetros y configuración del sistema AGD
            </p>
          </div>
        </div>
        {isSuperAdmin && (
          <Button className="shrink-0 rounded-full">
            <Plus size={16} />
            Nuevo registro
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg border border-border bg-surface p-1">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === key
                ? 'bg-primary text-white shadow-sm'
                : 'hover:bg-primary/5'
            }`}
            style={tab === key ? {} : { color: 'var(--foreground)' }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tipos de operador */}
      {tab === 'tipos' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Tipos de operador registrados</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left" style={{ borderColor: 'var(--border)', background: 'var(--background)' }}>
                    {['ID', 'Código', 'Nombre', 'Estado', isSuperAdmin ? 'Acciones' : ''].map((c) => (
                      <th key={c} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--steel)' }}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CATALOG_TIPOS.map((t) => (
                    <tr key={t.id} className="border-b transition-colors hover:bg-primary/5" style={{ borderColor: 'var(--border)' }}>
                      <td className="px-4 py-3 font-mono text-[11px]" style={{ color: 'var(--steel)' }}>{t.id}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold" style={{ color: 'var(--foreground)' }}>{t.codigo}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--foreground)' }}>{t.nombre}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${t.activo ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                          {t.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      {isSuperAdmin && (
                        <td className="px-4 py-3">
                          <button className="text-xs font-medium text-primary hover:underline">Editar</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Servicios */}
      {tab === 'servicios' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Catálogo de servicios</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left" style={{ borderColor: 'var(--border)', background: 'var(--background)' }}>
                    {['ID', 'Código', 'Nombre del servicio', 'Unidad', isSuperAdmin ? 'Acciones' : ''].map((c) => (
                      <th key={c} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--steel)' }}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CATALOG_SERVICIOS.map((s) => (
                    <tr key={s.id} className="border-b transition-colors hover:bg-primary/5" style={{ borderColor: 'var(--border)' }}>
                      <td className="px-4 py-3 font-mono text-[11px]" style={{ color: 'var(--steel)' }}>{s.id}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold" style={{ color: 'var(--foreground)' }}>{s.codigo}</td>
                      <td className="px-4 py-3" style={{ color: 'var(--foreground)' }}>{s.nombre}</td>
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--steel)' }}>{s.unidad}</td>
                      {isSuperAdmin && (
                        <td className="px-4 py-3">
                          <button className="text-xs font-medium text-primary hover:underline">Editar</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Semáforos */}
      {tab === 'semaforos' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Reglas de semáforo AGD</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pb-4">
            {CATALOG_SEMAFOROS.map((s) => (
              <div
                key={s.estado}
                className="flex flex-col gap-2 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex items-start gap-3">
                  <span className={`mt-1 flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${SEMAFORO_CLS[s.estado]}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${SEMAFORO_DOT[s.estado]}`} />
                    {s.label}
                  </span>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{s.condicion}</p>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--steel)' }}>Acción: {s.accion}</p>
                  </div>
                </div>
                {isSuperAdmin && (
                  <button className="shrink-0 self-start text-xs font-medium text-primary hover:underline sm:self-center">
                    Editar regla
                  </button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Usuarios (SuperAdmin only) */}
      {tab === 'usuarios' && isSuperAdmin && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Gestión de usuarios</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left" style={{ borderColor: 'var(--border)', background: 'var(--background)' }}>
                    {['ID', 'Nombre', 'Rol', 'Email', 'Estado', 'Acciones'].map((c) => (
                      <th key={c} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--steel)' }}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MOCK_USUARIOS.map((u) => (
                    <tr key={u.id} className="border-b transition-colors hover:bg-primary/5" style={{ borderColor: 'var(--border)' }}>
                      <td className="px-4 py-3 font-mono text-[11px]" style={{ color: 'var(--steel)' }}>{u.id}</td>
                      <td className="px-4 py-3 font-medium" style={{ color: 'var(--foreground)' }}>{u.nombre}</td>
                      <td className="px-4 py-3"><Badge variant="outline" className="text-[11px]">{u.rol}</Badge></td>
                      <td className="px-4 py-3 text-xs font-mono" style={{ color: 'var(--steel)' }}>{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${u.estado === 'Activo' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-200'}`}>
                          {u.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button className="text-xs font-medium text-primary hover:underline">Editar</button>
                          <button className="text-xs font-medium text-red-600 hover:underline">
                            {u.estado === 'Activo' ? 'Desactivar' : 'Activar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  )
}

export default Catalogos

