import { useState } from 'react'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useAuthStore } from '../lib/store/auth'
import { useNotificationsStore } from '../lib/store/notifications'
import { puedeEmitirPsal } from '../lib/fur/aud-motor'
import { ESTADOS_EXPEDIENTE } from '../lib/fur/catalogs'
import { CanDo } from '../context/rbac'
import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../components/ui/sheet'
import { Separator } from '../components/ui/separator'
import { Textarea } from '../components/ui/textarea'

const SEMAFORO_CONFIG = {
  verde:    { label: 'Verde',    dot: 'bg-green-500',  badge: 'bg-green-100 text-green-800' },
  amarillo: { label: 'Amarillo', dot: 'bg-yellow-500', badge: 'bg-yellow-100 text-yellow-800' },
  rojo:     { label: 'Rojo',     dot: 'bg-red-500',    badge: 'bg-red-100 text-red-800' },
}

const estadoConfig = (code) =>
  ESTADOS_EXPEDIENTE.find(e => e.code === code) ?? { label: code ?? '—', color: 'bg-gray-100 text-gray-700' }

export default function Expedientes() {
  const {
    expedientes,
    registrarArribo,
    registrarGateIn,
    marcarVerificado,
    memorizarDocumento,
    liberarSoftLock,
    emitirPsal,
    registrarGateOut,
    cerrarExpediente,
  } = useExpedientesStore()
  const can   = useAuthStore(s => s.can)
  const pushN  = useNotificationsStore(s => s.push)
  const [filtro, setFiltro]     = useState('todos')
  const [selectedId, setSelectedId] = useState(null)
  const [motivo, setMotivo]     = useState('')

  const filtrados = filtro === 'todos'
    ? expedientes
    : expedientes.filter(e => e.semaforo === filtro)

  const exp  = selectedId ? expedientes.find(e => e.id === selectedId) : null
  const psal = exp ? puedeEmitirPsal(exp) : null

  const closeSheet = () => { setSelectedId(null); setMotivo('') }

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Expedientes</h1>
        <CanDo permission="expediente:create">
          <Button size="sm">+ Nuevo Expediente</Button>
        </CanDo>
      </div>

      {/* Filtros por semáforo */}
      <div className="flex gap-2 flex-wrap">
        {['todos', 'verde', 'amarillo', 'rojo'].map(f => {
          const count = f === 'todos' ? expedientes.length : expedientes.filter(e => e.semaforo === f).length
          return (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors border ${
                filtro === f
                  ? 'bg-foreground text-background border-foreground'
                  : 'bg-transparent text-muted-foreground border-border hover:border-foreground/40'
              }`}
            >
              {f === 'todos' ? 'Todos' : f.charAt(0).toUpperCase() + f.slice(1)} ({count})
            </button>
          )
        })}
      </div>

      {/* Tabla de expedientes */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-4 py-3 text-left font-medium">ID</th>
                  <th className="px-4 py-3 text-left font-medium">Cliente</th>
                  <th className="px-4 py-3 text-left font-medium">Tipo</th>
                  <th className="px-4 py-3 text-left font-medium">Semáforo</th>
                  <th className="px-4 py-3 text-left font-medium">Estado</th>
                  <th className="px-4 py-3 text-right font-medium">Peso (kg)</th>
                  <th className="px-4 py-3 text-left font-medium">Ingreso</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map(e => {
                  const sc  = SEMAFORO_CONFIG[e.semaforo] ?? SEMAFORO_CONFIG.verde
                  const est = estadoConfig(e.estado)
                  return (
                    <tr
                      key={e.id}
                      onClick={() => setSelectedId(e.id)}
                      className="border-b last:border-0 hover:bg-muted/40 cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-3 font-mono font-medium text-primary">{e.id}</td>
                      <td className="px-4 py-3">{e.cliente}</td>
                      <td className="px-4 py-3 text-muted-foreground">{e.tipo}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${sc.badge}`}>
                          <span className={`size-1.5 rounded-full ${sc.dot}`} />
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${est.color}`}>
                          {est.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono">{e.pesoKg.toLocaleString()}</td>
                      <td className="px-4 py-3 text-muted-foreground">{e.fechaIngreso}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Panel de detalle */}
      <Sheet open={!!selectedId} onOpenChange={(open) => { if (!open) closeSheet() }}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {exp && (
            <>
              <SheetHeader>
                <SheetTitle className="font-mono">{exp.id}</SheetTitle>
                <p className="text-sm text-muted-foreground px-4">{exp.cliente} · {exp.tipo} · {exp.origen}</p>
              </SheetHeader>

              <div className="px-4 pb-6 space-y-5">
                {/* Resumen FUR */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Decl. (kg)</p>
                    <p className="font-semibold text-sm">
                      {(exp.siduneaData?.pesoDeclarado ?? exp.pesoKg).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Recibido (kg)</p>
                    <p className="font-semibold text-sm">
                      {exp.recepcionWMS ? exp.recepcionWMS.pesoRecibido.toLocaleString() : '—'}
                    </p>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Varianza</p>
                    <p className={`font-semibold text-sm ${
                      exp.audResult
                        ? exp.audResult.semaforo === 'verde'    ? 'text-green-600'
                        : exp.audResult.semaforo === 'amarillo' ? 'text-yellow-600'
                        : 'text-red-600'
                        : ''
                    }`}>
                      {exp.audResult ? `${(exp.audResult.varianzaPesoPct * 100).toFixed(2)}%` : '—'}
                    </p>
                  </div>
                </div>

                {/* Alertas FUR-AUD */}
                {exp.audResult?.alertas?.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Alertas FUR-AUD</p>
                    {exp.audResult.alertas.map((a, i) => (
                      <div
                        key={i}
                        className={`text-sm px-3 py-2 rounded-lg border ${
                          exp.audResult.softLock
                            ? 'bg-red-50 border-red-200 text-red-700'
                            : 'bg-yellow-50 border-yellow-200 text-yellow-700'
                        }`}
                      >
                        {a}
                      </div>
                    ))}
                  </div>
                )}

                {/* Datos SIDUNEA */}
                {exp.siduneaData && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Declaración SIDUNEA</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div><span className="text-muted-foreground">Nro.:</span> <span className="font-mono">{exp.siduneaData.nroDeclaracion}</span></div>
                      <div><span className="text-muted-foreground">Fecha:</span> {exp.siduneaData.fechaDeclaracion}</div>
                      <div><span className="text-muted-foreground">Régimen:</span> {exp.siduneaData.regimen}</div>
                      <div><span className="text-muted-foreground">Partida:</span> {exp.siduneaData.partidaArancelaria}</div>
                      <div><span className="text-muted-foreground">Peso decl.:</span> {Number(exp.siduneaData.pesoDeclarado).toLocaleString()} kg</div>
                      <div><span className="text-muted-foreground">Valor CIF:</span> USD {Number(exp.siduneaData.valorCIF).toLocaleString()}</div>
                    </div>
                  </div>
                )}

                {/* Datos Recepción WMS */}
                {exp.recepcionWMS && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Recepción WMS</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div><span className="text-muted-foreground">Peso recibido:</span> {Number(exp.recepcionWMS.pesoRecibido).toLocaleString()} kg</div>
                      <div><span className="text-muted-foreground">Bultos:</span> {exp.recepcionWMS.bultos}</div>
                      <div><span className="text-muted-foreground">Operador:</span> {exp.recepcionWMS.operador}</div>
                      <div><span className="text-muted-foreground">Tipo carga:</span> {exp.recepcionWMS.tipoCarga}</div>
                      {exp.recepcionWMS.observaciones && (
                        <div className="col-span-2">
                          <span className="text-muted-foreground">Obs.:</span> {exp.recepcionWMS.observaciones}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Liberar soft-lock (solo auditor) */}
                {exp.audResult?.softLock && can('softlock:liberar') && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-3">
                    <p className="text-sm font-semibold text-red-700">Liberar Soft-Lock</p>
                    <Textarea
                      placeholder="Motivo de liberación..."
                      value={motivo}
                      onChange={e => setMotivo(e.target.value)}
                      className="bg-white"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={!motivo.trim()}
                      onClick={() => { liberarSoftLock(exp.id, motivo); setMotivo('') }}
                    >
                      Liberar Soft-Lock
                    </Button>
                  </div>
                )}

                {/* Pase de Salida (P-SAL) */}
                <CanDo permission="psal:emit">
                  {psal?.ok
                    ? (
                      <Button className="w-full" onClick={() => {
                        emitirPsal(exp.id)
                        pushN({ tipo: 'success', titulo: 'P-SAL emitido', mensaje: `${exp.id} · ${exp.cliente}`, expedienteId: exp.id })
                      }}>
                        Emitir Pase de Salida (P-SAL)
                      </Button>
                    )
                    : (
                      <div className="text-sm text-muted-foreground bg-muted/40 rounded-lg p-3 text-center">
                        P-SAL no disponible: {psal?.razon}
                      </div>
                    )
                  }
                </CanDo>

                {/* Transiciones operativas Sprint 1 */}
                <div className="grid grid-cols-1 gap-2">
                  {exp.estado === 'abierto' && can('expediente:create') && (
                    <Button variant="outline" onClick={() => registrarArribo(exp.id, 'Operador AGD')}>
                      Registrar Arribo
                    </Button>
                  )}

                  {exp.estado === 'cita_tos' && can('gateIn:register') && (
                    <Button variant="outline" onClick={() => registrarGateIn(exp.id, 'Operador AGD')}>
                      Confirmar Gate-In
                    </Button>
                  )}

                  {exp.estado === 'recepcion_wms' && can('audit:review') && !exp.audResult?.softLock && exp.siduneaData && exp.recepcionWMS && (
                    <Button variant="outline" onClick={() => marcarVerificado(exp.id, 'Auditor')}>
                      Marcar Verificado
                    </Button>
                  )}

                  {exp.estado === 'recepcion_wms' && can('audit:review') && !exp.audResult?.softLock && (!exp.siduneaData || !exp.recepcionWMS) && (
                    <div className="text-xs text-muted-foreground bg-muted/30 rounded-md p-2 text-center">
                      Verificación requiere WMS {!exp.recepcionWMS ? '(pendiente)' : '✓'} y SIDUNEA {!exp.siduneaData ? '(pendiente)' : '✓'}
                    </div>
                  )}

                  {exp.estado === 'verificado' && can('sidunea:transcribe') && (
                    <Button variant="outline" onClick={() => {
                      memorizarDocumento(exp.id, 'Agente Aduanal')
                      pushN({ tipo: 'success', titulo: 'Documento memorizado', mensaje: `${exp.id} · ${exp.cliente} memorizado en SIDUNEA.`, expedienteId: exp.id })
                    }}>
                      Memorizar Documento
                    </Button>
                  )}

                  {exp.estado === 'pase_salida' && can('gateIn:register') && (
                    <Button variant="outline" onClick={() => registrarGateOut(exp.id, 'Operador AGD')}>
                      Registrar Gate-Out
                    </Button>
                  )}

                  {exp.estado === 'gate_out' && (can('*') || can('audit:review')) && (
                    <Button variant="outline" onClick={() => cerrarExpediente(exp.id, 'Sistema AGD')}>
                      Cerrar Expediente
                    </Button>
                  )}
                </div>

                <Separator />

                {/* Línea de tiempo */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Línea de tiempo</p>
                  {(exp.eventos ?? []).length === 0 ? (
                    <p className="text-xs text-muted-foreground italic">Sin eventos registrados.</p>
                  ) : (
                    <ol className="relative border-l border-border ml-2 space-y-4">
                      {[...(exp.eventos ?? [])].reverse().map((ev, i) => {
                        const dot =
                          ev.tipo === 'error'   ? 'bg-red-500 ring-red-200'
                          : ev.tipo === 'warning' ? 'bg-amber-500 ring-amber-200'
                          : ev.tipo === 'success' ? 'bg-green-500 ring-green-200'
                          : 'bg-blue-400 ring-blue-200'
                        const textColor =
                          ev.tipo === 'error'   ? 'text-red-700'
                          : ev.tipo === 'warning' ? 'text-amber-700'
                          : ev.tipo === 'success' ? 'text-green-700'
                          : 'text-foreground'
                        return (
                          <li key={i} className="ml-4">
                            <span className={`absolute -left-1.5 mt-1.5 size-3 rounded-full ring-2 ${dot}`} />
                            <p className={`text-xs font-semibold leading-tight ${textColor}`}>{ev.evento}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">
                              {ev.fecha}
                              {ev.actor ? ` · ${ev.actor}` : ''}
                            </p>
                          </li>
                        )
                      })}
                    </ol>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
