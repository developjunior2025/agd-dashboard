import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ManifiestoSchema } from '../lib/fur/schemas'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useNotificationsStore } from '../lib/store/notifications'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Ship, FileText, Package } from 'lucide-react'

const TIPO_BL_OPTS = [
  { value: 'master', label: 'Master BL' },
  { value: 'house',  label: 'House BL' },
  { value: 'directo', label: 'Directo' },
]

export default function PreArribo() {
  const registrarManifiesto = useExpedientesStore(s => s.registrarManifiesto)
  const push                = useNotificationsStore(s => s.push)
  const expedientes         = useExpedientesStore(s => s.expedientes)

  const preArribo = expedientes.filter(e => ['pre_arribo', 'manifestado'].includes(e.estado))

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(ManifiestoSchema),
  })

  const onSubmit = (data) => {
    const id = registrarManifiesto({ ...data, contenedores: [] }, 'Agente Aduanal')
    push({ tipo: 'success', titulo: 'Pre-arribo registrado', mensaje: `BL ${data.numeroBL} — Expediente ${id} creado`, expedienteId: id })
    reset()
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Ship className="h-7 w-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Pre-Arribo / Manifiesto</h1>
          <p className="text-sm text-muted-foreground">Registro de conocimientos de embarque y datos de la nave</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ── Formulario ── */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="h-4 w-4" />Nuevo Manifiesto</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Número BL" error={errors.numeroBL}>
                  <input {...register('numeroBL')} placeholder="MSKU123456789" className={input} />
                </Field>
                <Field label="Tipo BL" error={errors.tipoBL}>
                  <select {...register('tipoBL')} className={input}>
                    <option value="">Seleccionar…</option>
                    {TIPO_BL_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </Field>
                <Field label="Buque" error={errors.buque}>
                  <input {...register('buque')} placeholder="MSC OSCAR" className={input} />
                </Field>
                <Field label="Naviera" error={errors.naviera}>
                  <input {...register('naviera')} placeholder="Mediterranean Shipping" className={input} />
                </Field>
                <Field label="Fecha Arribo Estimada" error={errors.fechaArriboEstimada}>
                  <input type="date" {...register('fechaArriboEstimada')} className={input} />
                </Field>
                <Field label="Puerto" error={errors.puerto}>
                  <input {...register('puerto')} placeholder="Puerto Cabello" className={input} />
                </Field>
                <Field label="Consignatario" error={errors.consignatario}>
                  <input {...register('consignatario')} placeholder="Empresa S.A." className={input} />
                </Field>
                <Field label="Notificado" error={errors.notificado}>
                  <input {...register('notificado')} placeholder="Agente / Importador" className={input} />
                </Field>
                <Field label="Contenedores" error={errors.contenedores}>
                  <input type="number" {...register('contenedores')} placeholder="1" className={input} min="1" />
                </Field>
                <Field label="Peso Total (kg)" error={errors.pesoTotalKg}>
                  <input type="number" {...register('pesoTotalKg')} placeholder="24000" className={input} min="1" />
                </Field>
              </div>
              <Field label="Descripción de Carga" error={errors.descripcionCarga}>
                <textarea {...register('descripcionCarga')} rows={2} placeholder="Mercancía general, equipos electrónicos…" className={`${input} resize-none`} />
              </Field>
              <Button type="submit" disabled={isSubmitting} className="w-full">
                <Ship className="mr-2 h-4 w-4" />
                Registrar Pre-Arribo
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* ── Lista ── */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Package className="h-4 w-4" />En pre-arribo ({preArribo.length})</CardTitle></CardHeader>
          <CardContent>
            {preArribo.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-12">No hay manifiestos registrados aún.</p>
            ) : (
              <div className="space-y-3">
                {preArribo.map(e => (
                  <div key={e.id} className="rounded-lg border p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{e.id}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${e.estado === 'manifestado' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                        {e.estado.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{e.manifiesto?.buque} — BL: {e.manifiesto?.numeroBL}</p>
                    <p className="text-xs text-muted-foreground">Consignatario: {e.manifiesto?.consignatario}</p>
                    <p className="text-xs text-muted-foreground">ETA: {e.manifiesto?.fechaArriboEstimada}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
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
