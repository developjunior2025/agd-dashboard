import { useState } from 'react'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useAuthStore } from '../lib/store/auth'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Textarea } from '../components/ui/textarea'
import { CheckCircle2, XCircle } from 'lucide-react'

// ── Hitos del ciclo portuario E2E ─────────────────────────────────────────────
const HITOS = [
  { key: 'wms',       label: 'WMS',       check: e => !!e.recepcionWMS },
  { key: 'sidunea',   label: 'SIDUNEA',   check: e => !!e.siduneaData },
  { key: 'audOk',     label: 'FUR-AUD',   check: e => !!e.audResult && !e.audResult.softLock },
  { key: 'verificado',label: 'Verificado',check: e => ['verificado','memorizado','pase_salida','gate_out','cerrado'].includes(e.estado) },
  { key: 'memorizado',label: 'Memorizado',check: e => ['memorizado','pase_salida','gate_out','cerrado'].includes(e.estado) },
  { key: 'psal',      label: 'P-SAL',     check: e => !!e.psalFecha },
]

export default function Auditoria() {
  const { expedientes, liberarSoftLock, reset } = useExpedientesStore()
  const can = useAuthStore(s => s.can)
  const [motivoMap, setMotivoMap] = useState({})

  const verdes    = expedientes.filter(e => e.semaforo === 'verde').length
  const amarillos = expedientes.filter(e => e.semaforo === 'amarillo').length
  const rojos     = expedientes.filter(e => e.semaforo === 'rojo').length
  const softLocks = expedientes.filter(e => e.audResult?.softLock).length

  const conAlertas = expedientes.filter(e => e.audResult?.alertas?.length)

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Auditoría FUR-AUD</h1>
        {can('*') && (
          <Button variant="outline" size="sm" onClick={() => { reset(); setMotivoMap({}) }}>
            Reiniciar datos
          </Button>
        )}
      </div>

      {/* ── Tarjetas de resumen ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-4 pb-4">
            <p className="text-xs font-medium text-green-700 uppercase tracking-wide">Semáforo Verde</p>
            <p className="text-3xl font-bold text-green-700 mt-1">{verdes}</p>
          </CardContent>
        </Card>
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-4 pb-4">
            <p className="text-xs font-medium text-yellow-700 uppercase tracking-wide">Semáforo Amarillo</p>
            <p className="text-3xl font-bold text-yellow-700 mt-1">{amarillos}</p>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-4 pb-4">
            <p className="text-xs font-medium text-red-700 uppercase tracking-wide">Semáforo Rojo</p>
            <p className="text-3xl font-bold text-red-700 mt-1">{rojos}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Soft-Locks Activos</p>
            <p className="text-3xl font-bold mt-1">{softLocks}</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Tabla FUR-AUD por expediente ── */}
      <Card>
        <CardHeader><CardTitle>Resultados FUR-AUD por expediente</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-4 py-3 text-left font-medium">Expediente</th>
                  <th className="px-4 py-3 text-left font-medium">Cliente</th>
                  <th className="px-4 py-3 text-right font-medium">Decl. (kg)</th>
                  <th className="px-4 py-3 text-right font-medium">Recib. (kg)</th>
                  <th className="px-4 py-3 text-right font-medium">Δ kg</th>
                  <th className="px-4 py-3 text-right font-medium">Varianza</th>
                  <th className="px-4 py-3 text-center font-medium">Semáforo</th>
                  <th className="px-4 py-3 text-center font-medium">Soft-Lock</th>
                  {can('softlock:liberar') && (
                    <th className="px-4 py-3 text-center font-medium">Liberar</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {expedientes.map(e => {
                  const aud         = e.audResult
                  const declaradoKg = e.siduneaData?.pesoDeclarado ?? e.pesoKg
                  const recibidoKg  = e.recepcionWMS?.pesoRecibido ?? null

                  return (
                    <tr key={e.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors align-top">
                      <td className="px-4 py-3 font-mono font-medium text-primary">{e.id}</td>
                      <td className="px-4 py-3">{e.cliente}</td>
                      <td className="px-4 py-3 text-right font-mono">{Number(declaradoKg).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-mono">
                        {recibidoKg !== null ? Number(recibidoKg).toLocaleString() : '—'}
                      </td>
                      <td className={`px-4 py-3 text-right font-mono ${
                        aud
                          ? aud.deltaKg > 0 ? 'text-green-600'
                          : aud.deltaKg < 0 ? 'text-red-600'
                          : 'text-muted-foreground'
                          : ''
                      }`}>
                        {aud ? `${aud.deltaKg > 0 ? '+' : ''}${aud.deltaKg}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {aud ? `${(aud.varianzaPesoPct * 100).toFixed(2)}%` : '—'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          title={e.semaforo}
                          className={`inline-block size-3 rounded-full ${
                            e.semaforo === 'verde'    ? 'bg-green-500'
                            : e.semaforo === 'amarillo' ? 'bg-yellow-500'
                            : 'bg-red-500'
                          }`}
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        {aud?.softLock
                          ? <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">Activo</span>
                          : <span className="text-xs text-muted-foreground">—</span>
                        }
                      </td>
                      {can('softlock:liberar') && (
                        <td className="px-4 py-3">
                          {aud?.softLock
                            ? (
                              <div className="flex flex-col gap-1.5 min-w-[200px]">
                                <Textarea
                                  placeholder="Motivo..."
                                  className="text-xs min-h-14"
                                  value={motivoMap[e.id] ?? ''}
                                  onChange={ev => setMotivoMap(m => ({ ...m, [e.id]: ev.target.value }))}
                                />
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  disabled={!motivoMap[e.id]?.trim()}
                                  onClick={() => {
                                    liberarSoftLock(e.id, motivoMap[e.id])
                                    setMotivoMap(m => { const n = { ...m }; delete n[e.id]; return n })
                                  }}
                                >
                                  Liberar
                                </Button>
                              </div>
                            )
                            : null
                          }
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

      {/* ── Panel de alertas activas ── */}
      <Card>
        <CardHeader><CardTitle>Alertas activas</CardTitle></CardHeader>
        <CardContent>
          {conAlertas.length === 0
            ? <p className="text-sm text-muted-foreground">No hay alertas activas.</p>
            : (
              <div className="space-y-4">
                {conAlertas.map(e => (
                  <div key={e.id}>
                    <p className="text-xs font-semibold text-muted-foreground mb-1.5">
                      {e.id} — {e.cliente}
                    </p>
                    {e.audResult.alertas.map((a, i) => (
                      <div
                        key={i}
                        className={`text-sm px-3 py-2 rounded-lg mb-1 border ${
                          e.audResult.softLock
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                        }`}
                      >
                        {a}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )
          }
        </CardContent>
      </Card>

      {/* ── Compliance matrix ─────────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-500" />
            Matriz de Cumplimiento E2E
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-4 py-3 text-left font-medium">Expediente</th>
                  <th className="px-4 py-3 text-left font-medium">Cliente</th>
                  <th className="px-4 py-3 text-left font-medium">Estado</th>
                  {HITOS.map(h => (
                    <th key={h.key} className="px-3 py-3 text-center font-medium text-xs uppercase tracking-wide">{h.label}</th>
                  ))}
                  <th className="px-4 py-3 text-center font-medium">Score</th>
                </tr>
              </thead>
              <tbody>
                {expedientes.map(e => {
                  const checks = HITOS.map(h => h.check(e))
                  const score  = checks.filter(Boolean).length
                  const pct    = Math.round((score / HITOS.length) * 100)
                  return (
                    <tr key={e.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">{e.id}</td>
                      <td className="px-4 py-3 text-xs">{e.cliente}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                          {e.estado.replace('_', ' ')}
                        </span>
                      </td>
                      {checks.map((ok, i) => (
                        <td key={i} className="px-3 py-3 text-center">
                          {ok
                            ? <CheckCircle2 size={14} className="mx-auto text-green-500" />
                            : <XCircle     size={14} className="mx-auto text-muted-foreground/40" />
                          }
                        </td>
                      ))}
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                pct === 100 ? 'bg-green-500'
                                : pct >= 50  ? 'bg-amber-500'
                                : 'bg-red-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className={`text-[10px] font-bold ${
                            pct === 100 ? 'text-green-600'
                            : pct >= 50  ? 'text-amber-600'
                            : 'text-red-600'
                          }`}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
