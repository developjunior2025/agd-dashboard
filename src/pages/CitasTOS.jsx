import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useAuthStore } from '../lib/store/auth'
import { CitaTOSSchema } from '../lib/fur/schemas'
import { MUELLES, TIPOS_CARGA } from '../lib/fur/catalogs'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { EmptyState } from '../components/ui/empty-state'
import { CalendarClock, CalendarCheck } from 'lucide-react'

const ESTADO_CHIP = {
  'Pendiente':  'bg-blue-100 text-blue-700',
  'En proceso': 'bg-yellow-100 text-yellow-700',
  'Completada': 'bg-green-100 text-green-700',
  'Cancelada':  'bg-gray-100 text-gray-600',
}

export default function CitasTOS() {
  const { expedientes, citas, crearCita } = useExpedientesStore()
  const can = useAuthStore(s => s.can)
  const [showForm, setShowForm] = useState(false)

  // Solo expedientes que pueden pasar al estado cita_tos
  const sinCita = expedientes.filter(
    e => !e.citaId && ['abierto', 'arribo'].includes(e.estado)
  )

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(CitaTOSSchema),
    defaultValues: {
      expedienteId: '', buque: '', fecha: '', hora: '',
      muelle: '', tipoCarga: '', contenedores: '', observaciones: '',
    },
  })

  const onSubmit = (data) => {
    crearCita(data)
    reset()
    setShowForm(false)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Citas TOS</h1>
        {can('cita:manage') && (
          <Button size="sm" onClick={() => setShowForm(v => !v)}>
            {showForm ? 'Cancelar' : '+ Nueva Cita'}
          </Button>
        )}
      </div>

      {/* ── Formulario nueva cita ── */}
      {showForm && can('cita:manage') && (
        <Card>
          <CardHeader><CardTitle>Nueva Cita TOS</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* Expediente */}
                <div className="col-span-full">
                  <label className="text-sm font-medium mb-1 block">Expediente</label>
                  <select
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register('expedienteId')}
                  >
                    <option value="">— Seleccionar expediente —</option>
                    {sinCita.map(e => (
                      <option key={e.id} value={e.id}>{e.id} – {e.cliente}</option>
                    ))}
                  </select>
                  {errors.expedienteId && (
                    <p className="text-xs text-destructive mt-1">{errors.expedienteId.message}</p>
                  )}
                </div>

                {/* Buque */}
                <div className="col-span-full">
                  <label className="text-sm font-medium mb-1 block">Nombre del buque</label>
                  <Input {...register('buque')} placeholder="p.ej. MSC CARACAS V" />
                  {errors.buque && (
                    <p className="text-xs text-destructive mt-1">{errors.buque.message}</p>
                  )}
                </div>

                {/* Fecha */}
                <div>
                  <label className="text-sm font-medium mb-1 block">Fecha ETA</label>
                  <Input type="date" {...register('fecha')} />
                  {errors.fecha && (
                    <p className="text-xs text-destructive mt-1">{errors.fecha.message}</p>
                  )}
                </div>

                {/* Hora */}
                <div>
                  <label className="text-sm font-medium mb-1 block">Hora (HH:MM)</label>
                  <Input type="time" {...register('hora')} />
                  {errors.hora && (
                    <p className="text-xs text-destructive mt-1">{errors.hora.message}</p>
                  )}
                </div>

                {/* Muelle */}
                <div>
                  <label className="text-sm font-medium mb-1 block">Muelle</label>
                  <select
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    {...register('muelle')}
                  >
                    <option value="">— Seleccionar —</option>
                    {MUELLES.map(m => (
                      <option key={m.code} value={m.code}>{m.label}</option>
                    ))}
                  </select>
                  {errors.muelle && (
                    <p className="text-xs text-destructive mt-1">{errors.muelle.message}</p>
                  )}
                </div>

                {/* Tipo de carga */}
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

                {/* Contenedores */}
                <div>
                  <label className="text-sm font-medium mb-1 block">Nro. contenedores</label>
                  <Input type="number" placeholder="Opcional" {...register('contenedores')} />
                </div>

                {/* Observaciones */}
                <div className="col-span-full">
                  <label className="text-sm font-medium mb-1 block">Observaciones</label>
                  <Textarea placeholder="Observaciones opcionales..." {...register('observaciones')} />
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={isSubmitting}>Programar Cita</Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => { reset(); setShowForm(false) }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* ── Lista de citas ── */}
      <Card>
        <CardHeader>
          <CardTitle>Citas programadas ({citas.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {citas.length === 0
            ? <p className="text-sm text-muted-foreground p-4">No hay citas registradas.</p>
            : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30">
                      <th className="px-4 py-3 text-left font-medium">ID</th>
                      <th className="px-4 py-3 text-left font-medium">Expediente</th>
                      <th className="px-4 py-3 text-left font-medium">Buque</th>
                      <th className="px-4 py-3 text-left font-medium">ETA / Hora</th>
                      <th className="px-4 py-3 text-left font-medium">Muelle / Tipo</th>
                      <th className="px-4 py-3 text-center font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {citas.map(c => (
                      <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{c.id}</td>
                        <td className="px-4 py-3 font-mono font-medium text-primary">
                          {c.expediente ?? c.expedienteId}
                        </td>
                        <td className="px-4 py-3">{c.buque}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {c.eta ?? c.fecha}{c.ventana ? ` ${c.ventana}` : c.hora ? ` ${c.hora}` : ''}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {c.tipo ?? c.tipoCarga}
                          {c.muelle ? ` · ${c.muelle}` : ''}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${ESTADO_CHIP[c.estado] ?? 'bg-gray-100 text-gray-600'}`}>
                            {c.estado}
                          </span>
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
    </div>
  )
}
