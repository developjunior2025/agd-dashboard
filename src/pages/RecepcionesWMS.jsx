import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useAuthStore } from '../lib/store/auth'
import { useNotificationsStore } from '../lib/store/notifications'
import { RecepcionWMSSchema } from '../lib/fur/schemas'
import { TIPOS_CARGA } from '../lib/fur/catalogs'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'

const SEMAFORO_COLORS = {
  verde:    'text-green-600',
  amarillo: 'text-yellow-600',
  rojo:     'text-red-600',
}

const SEMAFORO_BG = {
  verde:    'bg-green-50 border-green-200',
  amarillo: 'bg-yellow-50 border-yellow-200',
  rojo:     'bg-red-50 border-red-200',
}

export default function RecepcionesWMS() {
  const { expedientes, registrarRecepcion } = useExpedientesStore()
  const pushN = useNotificationsStore(s => s.push)
  const can = useAuthStore(s => s.can)
  const [selectedId, setSelectedId] = useState(null)
  const [lastAud, setLastAud]       = useState(null)

  // Pendientes: ya pasaron por cita/gate-in y no tienen recepción registrada
  const pendientes  = expedientes.filter(
    e => e.citaId && !e.recepcionWMS && ['cita_tos', 'gate_in'].includes(e.estado)
  )
  const completadas = expedientes.filter(e => e.recepcionWMS)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(RecepcionWMSSchema),
    defaultValues: {
      pesoRecibido: '', bultos: '', operador: '',
      tipoCarga: '', observaciones: '', romana1: '', romana2: '',
    },
  })

  const onSubmit = (data) => {
    if (!selectedId) return
    const expAntes = useExpedientesStore.getState().expedientes.find(e => e.id === selectedId)
    registrarRecepcion(selectedId, data)
    const aud = useExpedientesStore.getState().expedientes.find(e => e.id === selectedId)?.audResult
    setLastAud(aud ?? null)
    if (aud?.softLock) {
      pushN({ tipo: 'error', titulo: 'Soft-Lock activado', mensaje: `${selectedId} · ${expAntes?.cliente}: varianza ${(aud.varianzaPesoPct * 100).toFixed(1)}%`, expedienteId: selectedId })
    } else if (aud?.semaforo === 'amarillo') {
      pushN({ tipo: 'warning', titulo: 'Alerta FUR-AUD', mensaje: `${selectedId}: semaforo amarillo`, expedienteId: selectedId })
    } else if (aud) {
      pushN({ tipo: 'success', titulo: 'Recepción registrada', mensaje: `${selectedId} ok · ${data.pesoRecibido} kg`, expedienteId: selectedId })
    }
    reset()
    setSelectedId(null)
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Recepciones WMS</h1>

      {/* ── Formulario de registro ── */}
      {can('recepcion:create') && (
        <Card>
          <CardHeader><CardTitle>Registrar Recepción</CardTitle></CardHeader>
          <CardContent className="space-y-4">

            {/* Selección de expediente */}
            <div>
              <label className="text-sm font-medium mb-1 block">Expediente</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedId ?? ''}
                onChange={e => { setSelectedId(e.target.value || null); setLastAud(null) }}
              >
                <option value="">— Seleccionar expediente pendiente —</option>
                {pendientes.map(e => (
                  <option key={e.id} value={e.id}>{e.id} – {e.cliente}</option>
                ))}
              </select>
              {pendientes.length === 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  No hay expedientes con cita TOS pendientes de recepción.
                </p>
              )}
            </div>

            {selectedId && (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Peso recibido (kg)</label>
                    <Input type="number" step="0.01" {...register('pesoRecibido')} />
                    {errors.pesoRecibido && (
                      <p className="text-xs text-destructive mt-1">{errors.pesoRecibido.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Bultos</label>
                    <Input type="number" {...register('bultos')} />
                    {errors.bultos && (
                      <p className="text-xs text-destructive mt-1">{errors.bultos.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Operador responsable</label>
                    <Input {...register('operador')} />
                    {errors.operador && (
                      <p className="text-xs text-destructive mt-1">{errors.operador.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Tipo de carga</label>
                    <select
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      {...register('tipoCarga')}
                    >
                      <option value="">— Seleccionar —</option>
                      {TIPOS_CARGA.map(t => (
                        <option key={t.code} value={t.code}>{t.label}</option>
                      ))}
                    </select>
                    {errors.tipoCarga && (
                      <p className="text-xs text-destructive mt-1">{errors.tipoCarga.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Romana 1 (kg)</label>
                    <Input type="number" step="0.01" placeholder="Opcional" {...register('romana1')} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Romana 2 (kg)</label>
                    <Input type="number" step="0.01" placeholder="Opcional" {...register('romana2')} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Observaciones</label>
                  <Textarea placeholder="Observaciones opcionales..." {...register('observaciones')} />
                </div>
                <Button type="submit" disabled={isSubmitting}>Registrar Recepción</Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Resultado FUR-AUD ── */}
      {lastAud && (
        <div className={`rounded-lg border p-4 ${SEMAFORO_BG[lastAud.semaforo] ?? 'bg-muted/40 border-border'}`}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="font-semibold">Resultado FUR-AUD</p>
              <p className={`text-lg font-bold ${SEMAFORO_COLORS[lastAud.semaforo]}`}>
                Semáforo: {lastAud.semaforo.charAt(0).toUpperCase() + lastAud.semaforo.slice(1)}
              </p>
              <p className="text-sm">
                Varianza peso: <span className="font-medium">{(lastAud.varianzaPesoPct * 100).toFixed(2)}%</span>
                {' '}({lastAud.deltaKg > 0 ? '+' : ''}{lastAud.deltaKg} kg)
              </p>
              {lastAud.alertas.map((a, i) => (
                <p key={i} className="text-sm font-medium">{a}</p>
              ))}
            </div>
            <button onClick={() => setLastAud(null)} className="text-xs text-muted-foreground underline shrink-0 mt-1">
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* ── Recepciones completadas ── */}
      <Card>
        <CardHeader><CardTitle>Completadas ({completadas.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {completadas.length === 0
            ? <p className="text-sm text-muted-foreground p-4">Sin recepciones completadas aún.</p>
            : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="px-4 py-3 text-left font-medium">Expediente</th>
                      <th className="px-4 py-3 text-left font-medium">Cliente</th>
                      <th className="px-4 py-3 text-right font-medium">Peso recibido</th>
                      <th className="px-4 py-3 text-right font-medium">Bultos</th>
                      <th className="px-4 py-3 text-center font-medium">Semáforo</th>
                      <th className="px-4 py-3 text-right font-medium">Varianza</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completadas.map(e => (
                      <tr key={e.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-mono font-medium text-primary">{e.id}</td>
                        <td className="px-4 py-3">{e.cliente}</td>
                        <td className="px-4 py-3 text-right font-mono">
                          {Number(e.recepcionWMS.pesoRecibido).toLocaleString()} kg
                        </td>
                        <td className="px-4 py-3 text-right">{e.recepcionWMS.bultos}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`text-xs font-semibold ${SEMAFORO_COLORS[e.semaforo]}`}>
                            {e.semaforo}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {e.audResult ? `${(e.audResult.varianzaPesoPct * 100).toFixed(2)}%` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </CardContent>
      </Card>

      {/* ── Pendientes de recepción ── */}
      <Card>
        <CardHeader><CardTitle>Pendientes de recepción ({pendientes.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {pendientes.length === 0
            ? <p className="text-sm text-muted-foreground p-4">No hay expedientes pendientes.</p>
            : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="px-4 py-3 text-left font-medium">Expediente</th>
                      <th className="px-4 py-3 text-left font-medium">Cliente</th>
                      <th className="px-4 py-3 text-left font-medium">Operador</th>
                      <th className="px-4 py-3 text-right font-medium">Peso esperado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendientes.map(e => (
                      <tr
                        key={e.id}
                        onClick={() => setSelectedId(e.id)}
                        className={`border-b last:border-0 cursor-pointer hover:bg-muted/40 transition-colors ${selectedId === e.id ? 'bg-muted/60' : ''}`}
                      >
                        <td className="px-4 py-3 font-mono font-medium text-primary">{e.id}</td>
                        <td className="px-4 py-3">{e.cliente}</td>
                        <td className="px-4 py-3 text-muted-foreground">{e.operador}</td>
                        <td className="px-4 py-3 text-right font-mono">{e.pesoKg.toLocaleString()} kg</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </CardContent>
      </Card>
    </div>
  )
}
