import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { useRole } from '../context/role-context'
import { MOCK_EXPEDIENTES } from '../lib/mock-data'
import { ChevronDown, ChevronRight, FolderOpen, Plus } from 'lucide-react'

const SEMAFORO = {
  verde:    { label: 'Conforme',    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  amarillo: { label: 'En revisión', cls: 'bg-amber-50 text-amber-700 border-amber-200',   dot: 'bg-amber-400'   },
  rojo:     { label: 'Bloqueado',   cls: 'bg-red-50 text-red-700 border-red-200',          dot: 'bg-red-500'     },
}

const EVENTO_DOT = {
  info:    'bg-blue-400',
  success: 'bg-emerald-500',
  warning: 'bg-amber-400',
  error:   'bg-red-500',
}

const FILTROS = [
  { key: 'Todos',    label: 'Todos' },
  { key: 'verde',    label: 'Conformes' },
  { key: 'amarillo', label: 'En revisión' },
  { key: 'rojo',     label: 'Bloqueados' },
]

function Expedientes() {
  const { role } = useRole()
  const [filtro, setFiltro] = useState('Todos')
  const [expanded, setExpanded] = useState(null)

  const canCreate = ['importador', 'agente', 'superadmin'].includes(role.id)
  const lista = MOCK_EXPEDIENTES.filter((e) => filtro === 'Todos' || e.semaforo === filtro)

  return (
    <section className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <FolderOpen className="text-primary shrink-0" size={22} />
          <div>
            <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--foreground)' }}>
              Expedientes
            </h1>
            <p className="text-sm" style={{ color: 'var(--steel)' }}>
              Casos logísticos activos en la red AGD
            </p>
          </div>
        </div>
        {canCreate && (
          <Button className="shrink-0 rounded-full">
            <Plus size={16} />
            Nuevo Expediente
          </Button>
        )}
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTROS.map(({ key, label }) => {
          const active = filtro === key
          return (
            <button
              key={key}
              onClick={() => setFiltro(key)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                active
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-surface hover:bg-primary/5'
              }`}
              style={active ? {} : { color: 'var(--foreground)' }}
            >
              {label}
            </button>
          )
        })}
        <span className="ml-auto text-xs" style={{ color: 'var(--steel)' }}>
          {lista.length} expediente{lista.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Lista */}
      <div className="space-y-3">
        {lista.map((exp) => {
          const isOpen = expanded === exp.id
          const sem = SEMAFORO[exp.semaforo]
          return (
            <Card key={exp.id} className="overflow-hidden">
              <CardHeader
                className="cursor-pointer select-none p-4"
                onClick={() => setExpanded(isOpen ? null : exp.id)}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    {isOpen
                      ? <ChevronDown size={16} className="text-primary shrink-0" />
                      : <ChevronRight size={16} className="shrink-0" style={{ color: 'var(--steel)' }} />
                    }
                    <div>
                      <p className="text-[11px] font-mono font-semibold" style={{ color: 'var(--steel)' }}>
                        {exp.id}
                      </p>
                      <p className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>
                        {exp.cliente}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pl-7 sm:pl-0">
                    <span className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${sem.cls}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${sem.dot}`} />
                      {sem.label}
                    </span>
                    <Badge variant="outline" className="text-[11px]">{exp.tipo}</Badge>
                    <span className="text-xs" style={{ color: 'var(--steel)' }}>{exp.origen}</span>
                    <span className="text-xs font-mono" style={{ color: 'var(--steel)' }}>
                      {(exp.pesoKg / 1000).toFixed(1)} t
                    </span>
                  </div>
                </div>
              </CardHeader>

              {isOpen && (
                <CardContent
                  className="border-t px-4 pb-5 pt-4"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {/* Metadata */}
                  <div className="mb-5 grid grid-cols-2 gap-y-3 text-sm sm:grid-cols-4">
                    {[
                      { label: 'Agente',       value: exp.agente },
                      { label: 'Operador',     value: exp.operador },
                      { label: 'Ingreso',      value: exp.fechaIngreso },
                      { label: 'ETA despacho', value: exp.fechaEsperada },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--steel)' }}>
                          {label}
                        </p>
                        <p style={{ color: 'var(--foreground)' }}>{value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Timeline */}
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--steel)' }}>
                    Timeline de eventos
                  </p>
                  <ol className="relative space-y-4 border-l-2 pl-5" style={{ borderColor: 'var(--border)' }}>
                    {exp.eventos.map((ev, i) => (
                      <li key={i} className="relative">
                        <span
                          className={`absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-white ${EVENTO_DOT[ev.tipo]}`}
                        />
                        <p className="font-mono text-[11px]" style={{ color: 'var(--steel)' }}>{ev.fecha}</p>
                        <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{ev.evento}</p>
                        <p className="text-xs" style={{ color: 'var(--steel)' }}>{ev.actor}</p>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>
    </section>
  )
}

export default Expedientes

