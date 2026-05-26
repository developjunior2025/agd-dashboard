import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { DUASchema } from '../lib/fur/schemas'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useNotificationsStore } from '../lib/store/notifications'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { FileText, CheckCircle } from 'lucide-react'

const REGIMENES = [
  { value: 'importacion_definitiva', label: 'Importación Definitiva' },
  { value: 'deposito_aduanero',      label: 'Depósito Aduanero' },
  { value: 'reexportacion',          label: 'Reexportación' },
  { value: 'transito',               label: 'Tránsito Aduanero' },
]

export default function DUA() {
  const expedientes  = useExpedientesStore(s => s.expedientes)
  const registrarDUA = useExpedientesStore(s => s.registrarDUA)
  const push         = useNotificationsStore(s => s.push)

  const sinDUA = expedientes.filter(e => !['cerrado', 'gate_out', 'entregado'].includes(e.estado) && !e.dua)

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    resolver: zodResolver(DUASchema),
  })

  const valorFOB    = Number(watch('valorFOB') || 0)
  const flete       = Number(watch('flete')    || 0)
  const seguro      = Number(watch('seguro')   || 0)
  const valorCIF    = valorFOB + flete + seguro

  const onSubmit = (data, e) => {
    const expId = e.nativeEvent.submitter?.closest('form')?.dataset?.expId
      ?? document.getElementById('expSelect')?.value
    if (!expId) return
    registrarDUA(expId, { ...data, valorCIF }, 'Agente Aduanal')
    push({ tipo: 'success', titulo: 'DUA registrada', mensaje: `DUA ${data.numeroDUA} vinculada a ${expId}`, expedienteId: expId })
    reset()
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <FileText className="h-7 w-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Declaración Única Aduanera (DUA)</h1>
          <p className="text-sm text-muted-foreground">Vincular DUA al expediente correspondiente</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Registrar DUA</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Field label="Expediente" error={null}>
                <select id="expSelect" className={input}>
                  <option value="">Seleccionar expediente…</option>
                  {sinDUA.map(e => (
                    <option key={e.id} value={e.id}>{e.id} — {e.cliente}</option>
                  ))}
                </select>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Número DUA" error={errors.numeroDUA}>
                  <input {...register('numeroDUA')} placeholder="DUA-2026-00001" className={input} />
                </Field>
                <Field label="Régimen Aduanero" error={errors.regimen}>
                  <select {...register('regimen')} className={input}>
                    <option value="">Seleccionar…</option>
                    {REGIMENES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </Field>
                <Field label="Partida Arancelaria" error={errors.partidaArancelaria}>
                  <input {...register('partidaArancelaria')} placeholder="8471.30.00" className={input} />
                </Field>
                <Field label="País de Origen" error={errors.paisOrigen}>
                  <input {...register('paisOrigen')} placeholder="China" className={input} />
                </Field>
                <Field label="Agente Aduanal" error={errors.agenteAduanal}>
                  <input {...register('agenteAduanal')} placeholder="Nombre del agente" className={input} />
                </Field>
                <Field label="Valor FOB (USD)" error={errors.valorFOB}>
                  <input type="number" {...register('valorFOB')} placeholder="0.00" step="0.01" className={input} />
                </Field>
                <Field label="Flete (USD)" error={errors.flete}>
                  <input type="number" {...register('flete')} placeholder="0.00" step="0.01" className={input} />
                </Field>
                <Field label="Seguro (USD)" error={errors.seguro}>
                  <input type="number" {...register('seguro')} placeholder="0.00" step="0.01" className={input} />
                </Field>
                <Field label="Tributos (USD)" error={errors.tributos}>
                  <input type="number" {...register('tributos')} placeholder="0.00" step="0.01" className={input} />
                </Field>
              </div>

              {/* CIF calculado */}
              <div className="rounded-md bg-muted p-3 text-sm">
                <span className="font-medium">Valor CIF calculado:</span>{' '}
                <span className="font-bold">USD {valorCIF.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>

              <Button type="submit" className="w-full">
                <CheckCircle className="mr-2 h-4 w-4" />
                Registrar DUA
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* DUAs registradas */}
        <Card>
          <CardHeader><CardTitle>Expedientes con DUA</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expedientes.filter(e => e.dua).length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-12">Sin DUAs registradas.</p>
              ) : expedientes.filter(e => e.dua).map(e => (
                <div key={e.id} className="rounded-lg border p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{e.id}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                      DUA: {e.dua.numeroDUA}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Régimen: {e.dua.regimen?.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-muted-foreground">Partida: {e.dua.partidaArancelaria} | CIF: USD {e.dua.valorCIF?.toFixed(2)}</p>
                </div>
              ))}
            </div>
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
