import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { EntregaSchema } from '../lib/fur/schemas'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useNotificationsStore } from '../lib/store/notifications'
import { useAuthStore } from '../lib/store/auth'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { PackageCheck, Truck, CheckCircle } from 'lucide-react'
import { useState } from 'react'

const CONDICIONES = [
  { value: 'buena',    label: 'Buena — Sin daños visibles' },
  { value: 'regular',  label: 'Regular — Daños menores' },
  { value: 'dañada',   label: 'Dañada — Daños visibles' },
]

export default function Entregas() {
  const expedientes    = useExpedientesStore(s => s.expedientes)
  const registrarEntrega = useExpedientesStore(s => s.registrarEntrega)
  const registrarGateOut = useExpedientesStore(s => s.registrarGateOut)
  const push           = useNotificationsStore(s => s.push)
  const can            = useAuthStore(s => s.can)

  const [expActivo, setExpActivo] = useState(null)
  const [entregadas, setEntregadas] = useState([])

  const paseSalida = expedientes.filter(e => e.estado === 'pase_salida')
  const gateOut    = expedientes.filter(e => e.estado === 'gate_out')
  const historial  = expedientes.filter(e => ['entregado', 'cerrado'].includes(e.estado))

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(EntregaSchema),
  })

  const onSubmit = (data) => {
    if (!expActivo) return
    // 1. Gate-Out (si no lo tiene)
    if (expActivo.estado === 'pase_salida') {
      registrarGateOut(expActivo.id)
    }
    // 2. Entrega
    registrarEntrega(expActivo.id, data)
    push({ tipo: 'success', titulo: 'Entrega confirmada', mensaje: `${expActivo.id} — Receptor: ${data.receptor.nombre}`, expedienteId: expActivo.id })
    setExpActivo(null)
    setEntregadas(prev => [...prev, expActivo.id])
    reset()
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <PackageCheck className="h-7 w-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Entregas</h1>
          <p className="text-sm text-muted-foreground">Registro de entrega final con confirmación del receptor</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Lista de pase salida */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Truck className="h-4 w-4" />Listos para entregar ({paseSalida.length + gateOut.length})</CardTitle></CardHeader>
          <CardContent>
            {paseSalida.length + gateOut.length === 0 ? (
              <p className="text-center py-10 text-sm text-muted-foreground">No hay expedientes en pase de salida.</p>
            ) : (
              <div className="space-y-2">
                {[...paseSalida, ...gateOut].map(e => (
                  <button
                    key={e.id}
                    onClick={() => setExpActivo(e)}
                    className={[
                      'w-full rounded-lg border p-3 text-left transition-all',
                      expActivo?.id === e.id ? 'border-primary bg-primary/5' : 'hover:bg-muted',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{e.id}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${e.estado === 'gate_out' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                        {e.estado.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{e.cliente}</p>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Formulario entrega */}
        <Card>
          <CardHeader>
            <CardTitle>
              {expActivo ? `Registrar entrega — ${expActivo.id}` : 'Seleccionar expediente'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!expActivo ? (
              <p className="text-center py-12 text-sm text-muted-foreground">Selecciona un expediente de la lista.</p>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Receptor */}
                <fieldset className="space-y-3 rounded-md border p-3">
                  <legend className="px-1 text-xs font-semibold text-muted-foreground">Receptor</legend>
                  <Field label="Nombre completo" error={errors.receptor?.nombre}>
                    <input {...register('receptor.nombre')} className={input} placeholder="Juan Pérez" />
                  </Field>
                  <Field label="Cédula" error={errors.receptor?.cedula}>
                    <input {...register('receptor.cedula')} className={input} placeholder="V-12345678" />
                  </Field>
                  <Field label="Relación con consignatario" error={errors.receptor?.relacion}>
                    <input {...register('receptor.relacion')} className={input} placeholder="Representante legal" />
                  </Field>
                </fieldset>

                {/* Transporte */}
                <fieldset className="space-y-3 rounded-md border p-3">
                  <legend className="px-1 text-xs font-semibold text-muted-foreground">Transporte</legend>
                  <Field label="Placa del vehículo" error={errors.transporte?.placa}>
                    <input {...register('transporte.placa')} className={input} placeholder="AB-123-DC" />
                  </Field>
                  <Field label="Conductor" error={errors.transporte?.conductor}>
                    <input {...register('transporte.conductor')} className={input} placeholder="María García" />
                  </Field>
                </fieldset>

                {/* Condición */}
                <Field label="Condición de la mercancía" error={errors.condicion}>
                  <select {...register('condicion')} className={input}>
                    <option value="">Seleccionar…</option>
                    {CONDICIONES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </Field>

                <Field label="Observaciones" error={errors.observaciones}>
                  <textarea {...register('observaciones')} rows={2} className={`${input} resize-none`} placeholder="Sin novedad…" />
                </Field>

                {(can('entrega:registrar') || can('*')) ? (
                  <Button type="submit" className="w-full">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Confirmar Entrega
                  </Button>
                ) : (
                  <p className="text-center text-xs text-muted-foreground">Sin permiso para registrar entregas.</p>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Historial */}
      {historial.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Historial de entregas ({historial.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {historial.map(e => (
                <div key={e.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <span className="font-medium">{e.id}</span>
                  <span className="text-muted-foreground">{e.cliente}</span>
                  {e.entregaData ? (
                    <span className="text-xs">Receptor: {e.entregaData.receptor?.nombre} — {e.entregaData.condicion}</span>
                  ) : null}
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">{e.estado}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-foreground">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error.message}</p>}
    </div>
  )
}

const input = 'w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring'
