import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRole } from '../context/role-context'
import { MOCK_EXPEDIENTES, MOCK_RECEPCIONES } from '../lib/mock-data'
import {
  AlertTriangle, CheckCircle2, Lock, LockOpen,
  ShieldAlert, ShieldCheck, XCircle,
} from 'lucide-react'

const SEMAFORO_CFG = {
  verde:    { label: 'Conforme',    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  amarillo: { label: 'En revisión', cls: 'bg-amber-50 text-amber-700 border-amber-200',     dot: 'bg-amber-400'   },
  rojo:     { label: 'Bloqueado',   cls: 'bg-red-50 text-red-700 border-red-200',            dot: 'bg-red-500'     },
}

const EVENTO_DOT = { success: 'bg-emerald-500', warning: 'bg-amber-400', error: 'bg-red-500', info: 'bg-blue-400' }

const INITIAL_AUDIT_LOG = [
  { ts: '2026-05-22 11:30', exp: 'EXP-2026-001', accion: 'Verificación de peso aprobada (+20 kg dentro del margen)', actor: 'Auditor', tipo: 'success' },
  { ts: '2026-05-22 08:45', exp: 'EXP-2026-003', accion: 'Soft-lock activado: documentos de importación incompletos', actor: 'Sistema AGD', tipo: 'error' },
  { ts: '2026-05-21 10:38', exp: 'EXP-2026-002', accion: 'Discrepancia registrada: diferencia -250 kg supera margen (±0.5%)', actor: 'Operador WMS', tipo: 'warning' },
  { ts: '2026-05-20 14:05', exp: 'EXP-2026-001', accion: 'Declaración SIDUNEA enviada a revisión', actor: 'Agente Aduanal', tipo: 'info' },
]

function AuditoriaDashboard() {
  const { role } = useRole()

  const [semaforos, setSemaforos] = useState(() =>
    Object.fromEntries(MOCK_EXPEDIENTES.map((e) => [e.id, e.semaforo]))
  )
  const [locked, setLocked] = useState(() => new Set(['EXP-2026-003']))
  const [auditLog, setAuditLog] = useState(INITIAL_AUDIT_LOG)

  const isAuditor = ['auditor', 'superadmin'].includes(role.id)

  function addLog(exp, accion, tipo) {
    const ts = new Date().toISOString().slice(0, 16).replace('T', ' ')
    setAuditLog((prev) => [{ ts, exp, accion, actor: role.label, tipo }, ...prev])
  }

  function toggleLock(id) {
    const wasLocked = locked.has(id)
    const next = new Set(locked)
    if (wasLocked) {
      next.delete(id)
      const original = MOCK_EXPEDIENTES.find((e) => e.id === id)?.semaforo ?? 'verde'
      setSemaforos((prev) => ({ ...prev, [id]: original }))
      addLog(id, 'Soft-lock desactivado — liberación comercial habilitada', 'success')
    } else {
      next.add(id)
      setSemaforos((prev) => ({ ...prev, [id]: 'rojo' }))
      addLog(id, 'Soft-lock activado — liberación comercial bloqueada', 'error')
    }
    setLocked(next)
  }

  function changeSemaforo(id, val) {
    setSemaforos((prev) => ({ ...prev, [id]: val }))
    addLog(id, `Semáforo actualizado → ${SEMAFORO_CFG[val].label}`, val === 'verde' ? 'success' : val === 'amarillo' ? 'warning' : 'error')
  }

  const verde = Object.values(semaforos).filter((s) => s === 'verde').length
  const amarillo = Object.values(semaforos).filter((s) => s === 'amarillo').length
  const rojo = Object.values(semaforos).filter((s) => s === 'rojo').length
  const discrepancias = MOCK_RECEPCIONES.filter((r) => r.discrepancia)

  const stats = [
    { label: 'Conformes',         value: verde,            icon: ShieldCheck,  color: 'text-emerald-600' },
    { label: 'En revisión',       value: amarillo,         icon: AlertTriangle,color: 'text-amber-500' },
    { label: 'Bloqueados',        value: rojo,             icon: XCircle,      color: 'text-red-500' },
    { label: 'Soft-locks activos',value: locked.size,      icon: Lock,         color: 'text-red-600' },
  ]

  return (
    <section className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 shadow-[var(--shadow-sm)]">
        <ShieldAlert className="text-primary shrink-0" size={22} />
        <div>
          <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--foreground)' }}>
            Auditoría
          </h1>
          <p className="text-sm" style={{ color: 'var(--steel)' }}>
            Control de semáforos, discrepancias y soft-lock en la red AGD
          </p>
        </div>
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

      {/* ── Semaphore table ──────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Control de semáforos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  className="border-b text-left"
                  style={{ borderColor: 'var(--border)', background: 'var(--background)' }}
                >
                  {['Expediente', 'Cliente', 'Operador', 'Tipo', 'Semáforo', 'Soft-lock', isAuditor ? 'Acciones' : ''].map((col) => (
                    <th
                      key={col}
                      className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold uppercase tracking-wide"
                      style={{ color: 'var(--steel)' }}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_EXPEDIENTES.map((exp) => {
                  const sem = semaforos[exp.id] ?? exp.semaforo
                  const cfg = SEMAFORO_CFG[sem]
                  const isLocked = locked.has(exp.id)
                  return (
                    <tr
                      key={exp.id}
                      className="border-b transition-colors hover:bg-primary/5"
                      style={{
                        borderColor: 'var(--border)',
                        background: isLocked ? 'rgba(239,68,68,0.04)' : 'transparent',
                      }}
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] font-semibold" style={{ color: 'var(--steel)' }}>
                        {exp.id}
                      </td>
                      <td className="px-4 py-3 font-medium" style={{ color: 'var(--foreground)' }}>
                        {exp.cliente}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--foreground)' }}>
                        {exp.operador}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-[11px]">{exp.tipo}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cfg.cls}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {isLocked
                          ? <span className="flex items-center gap-1 text-[11px] font-semibold text-red-600"><Lock size={11} /> Activo</span>
                          : <span className="text-[11px]" style={{ color: 'var(--steel)' }}>—</span>
                        }
                      </td>
                      {isAuditor && (
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {(['verde', 'amarillo', 'rojo']).filter((s) => s !== sem).map((s) => (
                              <button
                                key={s}
                                onClick={() => changeSemaforo(exp.id, s)}
                                className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors hover:opacity-75 ${SEMAFORO_CFG[s].cls}`}
                              >
                                → {SEMAFORO_CFG[s].label}
                              </button>
                            ))}
                            <button
                              onClick={() => toggleLock(exp.id)}
                              className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                                isLocked
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                              }`}
                            >
                              {isLocked ? <><LockOpen size={11} /> Desbloquear</> : <><Lock size={11} /> Soft-lock</>}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ── Discrepancias ────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            <CardTitle className="text-base">Discrepancias de peso activas</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pb-4">
          {discrepancias.length === 0 ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <p className="text-sm text-emerald-700">Sin discrepancias activas</p>
            </div>
          ) : (
            discrepancias.map((rec) => {
              const diff = rec.pesoPesado - rec.pesoDeclarado
              return (
                <div
                  key={rec.id}
                  className="rounded-lg border-l-4 border-l-red-400 border border-red-200 bg-red-50/50 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] font-semibold" style={{ color: 'var(--steel)' }}>
                        {rec.id} · {rec.expediente}
                      </p>
                      <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                        Declarado: <span className="font-mono">{rec.pesoDeclarado.toLocaleString()} kg</span>
                        {' '}→ Pesado: <span className="font-mono">{rec.pesoPesado.toLocaleString()} kg</span>
                        {' '}<span className="font-mono font-bold text-red-600">({diff > 0 ? `+${diff}` : diff} kg)</span>
                      </p>
                      <p className="text-xs" style={{ color: 'var(--steel)' }}>
                        {rec.fecha} {rec.hora} · Operador: {rec.operador} · {rec.ubicacion}
                      </p>
                    </div>
                    {isAuditor && (
                      <div className="flex gap-2">
                        <Button size="sm" className="rounded-full text-xs h-7 bg-red-600 text-white hover:bg-red-700">
                          Solicitar re-pesaje
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-full text-xs h-7">
                          Escalar
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>

      {/* ── Audit trail ─────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Bitácora de auditoría</CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          <ol className="relative space-y-4 border-l-2 pl-5" style={{ borderColor: 'var(--border)' }}>
            {auditLog.map((ev, i) => (
              <li key={i} className="relative">
                <span
                  className={`absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-white ${EVENTO_DOT[ev.tipo]}`}
                />
                <div className="flex flex-wrap items-baseline gap-2">
                  <p className="font-mono text-[11px]" style={{ color: 'var(--steel)' }}>{ev.ts}</p>
                  <p className="font-mono text-[11px] font-semibold" style={{ color: 'var(--steel)' }}>{ev.exp}</p>
                </div>
                <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{ev.accion}</p>
                <p className="text-xs" style={{ color: 'var(--steel)' }}>{ev.actor}</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </section>
  )
}

export default AuditoriaDashboard

