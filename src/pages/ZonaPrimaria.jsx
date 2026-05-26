import { useExpedientesStore } from '../lib/store/expedientes'
import { useNotificationsStore } from '../lib/store/notifications'
import { diasEnZonaPrimaria, estadoAbandono } from '../lib/utils/abandono'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { MapPin, AlertTriangle, Clock } from 'lucide-react'

const COLOR_MAP = {
  normal:  'bg-gray-100   text-gray-700',
  aviso:   'bg-yellow-100 text-yellow-700',
  alerta:  'bg-orange-100 text-orange-700',
  critico: 'bg-red-100    text-red-700',
}

export default function ZonaPrimaria() {
  const expedientes     = useExpedientesStore(s => s.expedientes)
  const registrarGateIn = useExpedientesStore(s => s.registrarGateIn)
  const push            = useNotificationsStore(s => s.push)

  const enZP = expedientes.filter(e => ['descargado', 'en_zona_primaria'].includes(e.estado))

  const handleGateIn = (e) => {
    registrarGateIn(e.id)
    push({ tipo: 'info', titulo: 'Gate-In registrado', mensaje: `${e.id} pasó a recepción WMS`, expedienteId: e.id })
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <MapPin className="h-7 w-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Zona Primaria</h1>
          <p className="text-sm text-muted-foreground">Control de contenedores en patio — reloj de abandono activo</p>
        </div>
      </div>

      {/* Resumen rápido */}
      <div className="grid gap-4 sm:grid-cols-4">
        {(['normal', 'aviso', 'alerta', 'critico']).map(nivel => {
          const count = enZP.filter(e => {
            if (!e.fechaIngresoZP) return nivel === 'normal'
            return estadoAbandono(diasEnZonaPrimaria(e.fechaIngresoZP)).nivel === nivel
          }).length
          const labels = { normal: 'Sin alerta', aviso: 'Aviso (15d+)', alerta: 'Alerta (20d+)', critico: 'Crítico (30d+)' }
          return (
            <Card key={nivel}>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground">{labels[nivel]}</p>
                <p className={`text-2xl font-bold mt-1 ${nivel === 'critico' ? 'text-red-600' : nivel === 'alerta' ? 'text-orange-600' : nivel === 'aviso' ? 'text-yellow-600' : 'text-gray-700'}`}>
                  {count}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Lista */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="h-4 w-4" />Contenedores en patio ({enZP.length})</CardTitle></CardHeader>
        <CardContent>
          {enZP.length === 0 ? (
            <p className="text-center py-12 text-sm text-muted-foreground">No hay contenedores en zona primaria.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="py-2 text-left font-medium">Expediente</th>
                    <th className="py-2 text-left font-medium">Cliente</th>
                    <th className="py-2 text-left font-medium">Estado</th>
                    <th className="py-2 text-left font-medium">Días en ZP</th>
                    <th className="py-2 text-left font-medium">Abandono</th>
                    <th className="py-2 text-left font-medium">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {enZP.map(e => {
                    const dias   = diasEnZonaPrimaria(e.fechaIngresoZP)
                    const ab     = estadoAbandono(dias)
                    return (
                      <tr key={e.id} className="border-b last:border-0">
                        <td className="py-2 font-medium">{e.id}</td>
                        <td className="py-2 text-muted-foreground">{e.cliente}</td>
                        <td className="py-2">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                            {e.estado.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-2">
                          {e.fechaIngresoZP ? (
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${COLOR_MAP[ab.nivel]}`}>
                              {dias}d
                            </span>
                          ) : <span className="text-xs text-muted-foreground">—</span>}
                        </td>
                        <td className="py-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${COLOR_MAP[ab.nivel]}`}>
                            {ab.mensaje}
                          </span>
                          {ab.nivel === 'critico' && (
                            <AlertTriangle className="inline ml-1 h-3 w-3 text-red-500" />
                          )}
                        </td>
                        <td className="py-2">
                          {e.estado !== 'cerrado' && (
                            <Button size="sm" variant="outline" onClick={() => handleGateIn(e)}>
                              Gate-In →
                            </Button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
