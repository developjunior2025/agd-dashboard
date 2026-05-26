import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useAuthStore } from '../lib/store/auth'
import { useNotificationsStore } from '../lib/store/notifications'
import { EmptyState } from '../components/ui/empty-state'
import { Truck, CheckCircle2 } from 'lucide-react'

export default function GateOut() {
  const { expedientes, registrarGateOut, cerrarExpediente, registrarNotificacion } = useExpedientesStore()
  const can   = useAuthStore(s => s.can)
  const pushN = useNotificationsStore(s => s.push)

  const [selectedId, setSelectedId] = useState(null)
  const [placa, setPlaca] = useState('')
  const [conductor, setConductor] = useState('')
  const [obs, setObs] = useState('')

  const pendientes = expedientes.filter(e => e.estado === 'pase_salida')
  const enGarita = expedientes.filter(e => e.estado === 'gate_out')

  const selected = selectedId ? expedientes.find(e => e.id === selectedId) : null

  const canConfirmGateOut =
    selected &&
    selected.estado === 'pase_salida' &&
    !!selected.psalFecha &&
    !selected.audResult?.softLock

  const onConfirmar = () => {
    if (!selected || !canConfirmGateOut) return
    registrarGateOut(selected.id, `Garita AGD (${conductor || 'Operador'})`)
    registrarNotificacion(selected.id, 'email')
    pushN({
      tipo: 'success',
      titulo: 'Gate-Out confirmado',
      mensaje: `${selected.id} · ${selected.cliente} ha salido del recinto portuario.`,
      expedienteId: selected.id,
    })
    setSelectedId(null)
    setPlaca('')
    setConductor('')
    setObs('')
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Gate-Out</h1>
        <p className="text-sm text-muted-foreground">Validación final de salida física del puerto.</p>
      </div>

      {can('gateIn:register') && (
        <Card>
          <CardHeader><CardTitle>Confirmar salida en garita</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Expediente</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedId ?? ''}
                onChange={e => setSelectedId(e.target.value || null)}
              >
                <option value="">Seleccionar expediente con P-SAL</option>
                {pendientes.map(e => (
                  <option key={e.id} value={e.id}>{e.id} - {e.cliente}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Placa del transporte</label>
                <Input value={placa} onChange={e => setPlaca(e.target.value)} placeholder="A12BCD" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Conductor</label>
                <Input value={conductor} onChange={e => setConductor(e.target.value)} placeholder="Nombre del conductor" />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Observaciones</label>
              <Textarea value={obs} onChange={e => setObs(e.target.value)} placeholder="Observaciones de salida..." />
            </div>

            {selected && (
              <div className="rounded-md border bg-muted/20 p-3 text-xs text-muted-foreground">
                <p>Estado actual: <strong>{selected.estado}</strong></p>
                <p>P-SAL: <strong>{selected.psalFecha ? 'Emitido' : 'No emitido'}</strong></p>
                <p>Soft-lock: <strong>{selected.audResult?.softLock ? 'Activo' : 'No'}</strong></p>
              </div>
            )}

            <Button disabled={!canConfirmGateOut} onClick={onConfirmar}>
              Confirmar Gate-Out
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Pendientes de Gate-Out ({pendientes.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {pendientes.length === 0 ? (
            <div className="p-4">
              <EmptyState icon={Truck} titulo="Sin pases de salida pendientes" descripcion="Cuando se emita un P-SAL para un expediente memorizado, aparecerá aquí para confirmación en garita." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="px-4 py-3 text-left">Expediente</th>
                    <th className="px-4 py-3 text-left">Cliente</th>
                    <th className="px-4 py-3 text-left">P-SAL</th>
                  </tr>
                </thead>
                <tbody>
                  {pendientes.map(e => (
                    <tr key={e.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-mono text-primary">{e.id}</td>
                      <td className="px-4 py-3">{e.cliente}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{e.psalFecha ?? 'Pendiente'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>En garita / listos para cierre ({enGarita.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {enGarita.length === 0 ? (
            <div className="p-2">
              <EmptyState icon={CheckCircle2} titulo="Sin expedientes en gate-out" descripcion="Los expedientes confirmados en garita aparecerán aquí listos para cierre de operación." />
            </div>
          ) : (
            enGarita.map(e => (
              <div key={e.id} className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="font-mono text-sm text-primary">{e.id}</p>
                  <p className="text-xs text-muted-foreground">{e.cliente}</p>
                </div>
                {(can('*') || can('gateIn:register')) && (
                  <Button size="sm" variant="outline" onClick={() => cerrarExpediente(e.id, 'Supervisor de patio')}>
                    Cerrar operación
                  </Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
