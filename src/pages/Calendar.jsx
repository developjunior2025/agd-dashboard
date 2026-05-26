import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRole } from '../context/role-context'
import { MOCK_CITAS } from '../lib/mock-data'
import { CalendarClock, CheckCircle2, Clock, Plus, XCircle } from 'lucide-react'

const ESTADO_CONFIG = {
  Confirmada:  { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Completada:  { cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  'En proceso': { cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  Pendiente:   { cls: 'bg-slate-50 text-slate-600 border-slate-200' },
  Cancelada:   { cls: 'bg-red-50 text-red-600 border-red-200' },
}

function CitasTOS() {
  const { role } = useRole()
  const canCreate = ['operador', 'superadmin'].includes(role.id)

  const stats = [
    { label: 'Total citas',   value: MOCK_CITAS.length,                                          icon: CalendarClock, color: 'text-primary' },
    { label: 'Confirmadas',   value: MOCK_CITAS.filter((c) => c.estado === 'Confirmada').length,  icon: CheckCircle2,  color: 'text-emerald-600' },
    { label: 'Pendientes',    value: MOCK_CITAS.filter((c) => c.estado === 'Pendiente').length,   icon: Clock,         color: 'text-amber-500' },
    { label: 'Canceladas',    value: MOCK_CITAS.filter((c) => c.estado === 'Cancelada').length,   icon: XCircle,       color: 'text-red-500' },
  ]

  return (
    <section className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <CalendarClock className="text-primary shrink-0" size={22} />
          <div>
            <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--foreground)' }}>
              Citas TOS
            </h1>
            <p className="text-sm" style={{ color: 'var(--steel)' }}>
              Programación de ventanas de carga y descarga en puerto
            </p>
          </div>
        </div>
        {canCreate && (
          <Button className="shrink-0 rounded-full">
            <Plus size={16} />
            Nueva Cita
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="flex items-center gap-3 p-4">
              <Icon className={`shrink-0 ${color}`} size={20} />
              <div>
                <p className="text-2xl font-black" style={{ color: 'var(--foreground)' }}>{value}</p>
                <p className="text-xs" style={{ color: 'var(--steel)' }}>{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Programación de citas</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  className="border-b text-left"
                  style={{ borderColor: 'var(--border)', background: 'var(--background)' }}
                >
                  {['ID', 'Expediente', 'Buque', 'ETA', 'Ventana', 'Operador', 'Tipo', 'Cont.', 'Peso (kg)', 'Estado', ''].map(
                    (col) => (
                      <th
                        key={col}
                        className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-wide"
                        style={{ color: 'var(--steel)' }}
                      >
                        {col}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {MOCK_CITAS.map((cita, i) => {
                  const est = ESTADO_CONFIG[cita.estado] ?? ESTADO_CONFIG['Pendiente']
                  return (
                    <tr
                      key={cita.id}
                      className="border-b transition-colors hover:bg-primary/5"
                      style={{ borderColor: 'var(--border)', background: i % 2 === 0 ? 'transparent' : 'var(--background)' }}
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] font-semibold" style={{ color: 'var(--steel)' }}>
                        {cita.id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs" style={{ color: 'var(--foreground)' }}>
                        {cita.expediente}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium" style={{ color: 'var(--foreground)' }}>
                        {cita.buque}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3" style={{ color: 'var(--foreground)' }}>
                        {cita.eta}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs" style={{ color: 'var(--foreground)' }}>
                        {cita.ventana}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--foreground)' }}>
                        {cita.operador}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge variant="outline" className="text-[11px]">{cita.tipo}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center font-mono font-semibold" style={{ color: 'var(--foreground)' }}>
                        {cita.contenedores}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs" style={{ color: 'var(--foreground)' }}>
                        {cita.pesoKg.toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${est.cls}`}>
                          {cita.estado}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {canCreate && cita.estado === 'Pendiente' && (
                          <button
                            className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                          >
                            Confirmar
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}

export default CitasTOS

