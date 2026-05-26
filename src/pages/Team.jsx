import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRole } from '../context/role-context'
import { MOCK_RECEPCIONES } from '../lib/mock-data'
import {
  AlertTriangle, CheckCircle2, ChevronDown, ChevronRight,
  Clock, Package, Plus, Scale, Warehouse,
} from 'lucide-react'

const ESTADO_CONFIG = {
  'Cerrada':            { cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  'En proceso':         { cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  'Pendiente revisión': { cls: 'bg-red-50 text-red-700 border-red-200' },
}

function fmt(kg) {
  return kg != null ? kg.toLocaleString() + ' kg' : '—'
}

function diffLabel(declarado, pesado) {
  if (pesado == null) return null
  const d = pesado - declarado
  return d === 0 ? '±0 kg' : d > 0 ? `+${d} kg` : `${d} kg`
}

function RecepcionesWMS() {
  const { role } = useRole()
  const [expanded, setExpanded] = useState(null)
  const canCreate = ['operador', 'superadmin'].includes(role.id)

  const stats = [
    { label: 'Total recepciones',  value: MOCK_RECEPCIONES.length,                                         icon: Warehouse,      color: 'text-primary' },
    { label: 'Cerradas',           value: MOCK_RECEPCIONES.filter((r) => r.estado === 'Cerrada').length,    icon: CheckCircle2,   color: 'text-blue-600' },
    { label: 'En proceso',         value: MOCK_RECEPCIONES.filter((r) => r.estado === 'En proceso').length, icon: Clock,          color: 'text-amber-500' },
    { label: 'Con discrepancia',   value: MOCK_RECEPCIONES.filter((r) => r.discrepancia).length,            icon: AlertTriangle,  color: 'text-red-500' },
  ]

  return (
    <section className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Warehouse className="text-primary shrink-0" size={22} />
          <div>
            <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--foreground)' }}>
              Recepciones WMS
            </h1>
            <p className="text-sm" style={{ color: 'var(--steel)' }}>
              Registro de recepción física, pesaje y trazabilidad de eventos
            </p>
          </div>
        </div>
        {canCreate && (
          <Button className="shrink-0 rounded-full">
            <Plus size={16} />
            Nueva Recepción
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

      {/* Recepciones list */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Registro de recepciones</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {MOCK_RECEPCIONES.map((rec, i) => {
            const isOpen = expanded === rec.id
            const est = ESTADO_CONFIG[rec.estado] ?? ESTADO_CONFIG['En proceso']
            const diff = diffLabel(rec.pesoDeclarado, rec.pesoPesado)
            const discColor = rec.discrepancia ? 'text-red-600 font-semibold' : 'text-emerald-600'

            return (
              <div
                key={rec.id}
                className={`border-b last:border-b-0 ${rec.discrepancia ? 'border-l-4 border-l-red-400' : ''}`}
                style={{ borderBottomColor: 'var(--border)' }}
              >
                {/* Row */}
                <button
                  className="w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-primary/5"
                  onClick={() => setExpanded(isOpen ? null : rec.id)}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      {isOpen
                        ? <ChevronDown size={16} className="text-primary shrink-0" />
                        : <ChevronRight size={16} className="shrink-0" style={{ color: 'var(--steel)' }} />
                      }
                      <div>
                        <p className="font-mono text-[11px] font-semibold" style={{ color: 'var(--steel)' }}>
                          {rec.id}
                        </p>
                        <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                          {rec.expediente} · {rec.fecha} {rec.hora}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pl-7 sm:pl-0">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${est.cls}`}>
                        {rec.estado}
                      </span>
                      <Badge variant="outline" className="flex items-center gap-1 text-[11px]">
                        <Package size={11} />
                        {rec.items} items
                      </Badge>
                      {rec.discrepancia && (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-red-600">
                          <AlertTriangle size={12} />
                          Discrepancia
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                {/* Expanded detail */}
                {isOpen && (
                  <div
                    className="border-t px-4 pb-5 pt-4"
                    style={{ borderColor: 'var(--border)', background: 'var(--background)' }}
                  >
                    {/* Peso comparison */}
                    <div className="mb-5 flex flex-wrap gap-4 rounded-lg border p-4" style={{ borderColor: 'var(--border)' }}>
                      <div className="flex items-center gap-2">
                        <Scale size={16} className="text-primary" />
                        <span className="text-xs font-semibold uppercase" style={{ color: 'var(--steel)' }}>
                          Peso declarado
                        </span>
                        <span className="font-mono font-semibold" style={{ color: 'var(--foreground)' }}>
                          {fmt(rec.pesoDeclarado)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Scale size={16} className="text-primary" />
                        <span className="text-xs font-semibold uppercase" style={{ color: 'var(--steel)' }}>
                          Peso pesado
                        </span>
                        <span className="font-mono font-semibold" style={{ color: 'var(--foreground)' }}>
                          {fmt(rec.pesoPesado)}
                        </span>
                      </div>
                      {diff && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold uppercase" style={{ color: 'var(--steel)' }}>
                            Diferencia
                          </span>
                          <span className={`font-mono font-semibold ${discColor}`}>{diff}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase" style={{ color: 'var(--steel)' }}>
                          Ubicación
                        </span>
                        <span className="text-sm" style={{ color: 'var(--foreground)' }}>{rec.ubicacion}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase" style={{ color: 'var(--steel)' }}>
                          Operador
                        </span>
                        <span className="text-sm" style={{ color: 'var(--foreground)' }}>{rec.operador}</span>
                      </div>
                    </div>

                    {/* Timeline */}
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--steel)' }}>
                      Timeline de eventos
                    </p>
                    <ol className="relative space-y-4 border-l-2 pl-5" style={{ borderColor: 'var(--border)' }}>
                      {rec.eventos.map((ev, j) => {
                        const isAlert = ev.evento.startsWith('ALERTA')
                        return (
                          <li key={j} className="relative">
                            <span
                              className={`absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-white ${
                                isAlert ? 'bg-red-500' : 'bg-primary'
                              }`}
                            />
                            <p className="font-mono text-[11px]" style={{ color: 'var(--steel)' }}>{ev.hora}</p>
                            <p
                              className={`text-sm font-medium ${isAlert ? 'text-red-600' : ''}`}
                              style={isAlert ? {} : { color: 'var(--foreground)' }}
                            >
                              {ev.evento}
                            </p>
                            <p className="text-xs" style={{ color: 'var(--steel)' }}>{ev.actor}</p>
                          </li>
                        )
                      })}
                    </ol>

                    {/* Action for discrepancy */}
                    {rec.discrepancia && canCreate && (
                      <div className="mt-4 flex gap-2">
                        <Button size="sm" className="rounded-full bg-red-600 text-white hover:bg-red-700">
                          Solicitar re-pesaje
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-full">
                          Notificar auditor
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>
    </section>
  )
}

export default RecepcionesWMS

