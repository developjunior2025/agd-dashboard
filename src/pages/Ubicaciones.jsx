import { useState } from 'react'
import { useUbicacionesStore } from '../lib/store/ubicaciones'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useNotificationsStore } from '../lib/store/notifications'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Grid3x3, Package, BoxSelect } from 'lucide-react'

const ZONAS = ['A', 'B', 'C']
const ZONA_LABELS = { A: 'Zona A — Seco General', B: 'Zona B — Refrigerado', C: 'Zona C — Peligroso' }

export default function Ubicaciones() {
  const ubicaciones       = useUbicacionesStore(s => s.ubicaciones)
  const asignar           = useUbicacionesStore(s => s.asignar)
  const liberar           = useUbicacionesStore(s => s.liberar)
  const ocupacion         = useUbicacionesStore(s => s.ocupacion)
  const asignarUbicacion  = useExpedientesStore(s => s.asignarUbicacion)
  const expedientes       = useExpedientesStore(s => s.expedientes)
  const push              = useNotificationsStore(s => s.push)

  const [zonaActiva, setZonaActiva] = useState('A')
  const [slotSel, setSlotSel]       = useState(null)
  const [expSel, setExpSel]         = useState('')

  const stats = ocupacion()
  const pendientesUbicar = expedientes.filter(e => e.estado === 'recepcion_wms')

  const slotsDe = (zona) => ubicaciones.filter(u => u.zona === zona)

  const handleAsignar = () => {
    if (!slotSel || !expSel) return
    asignar(slotSel.codigo, expSel)
    asignarUbicacion(expSel, slotSel.codigo)
    push({ tipo: 'success', titulo: 'Ubicación asignada', mensaje: `${expSel} → ${slotSel.codigo}`, expedienteId: expSel })
    setSlotSel(null)
    setExpSel('')
  }

  const handleLiberar = (codigo, expedienteId) => {
    liberar(codigo)
    push({ tipo: 'info', titulo: 'Ubicación liberada', mensaje: `${codigo} disponible`, expedienteId })
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Grid3x3 className="h-7 w-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Ubicaciones — Depósito WMS</h1>
          <p className="text-sm text-muted-foreground">720 slots: 3 zonas × 10 racks × 3 niveles × 8 posiciones</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-4">
        <KpiCard label="Total slots"     val={stats.total}                         />
        <KpiCard label="Ocupados"        val={stats.ocupadas}  color="text-orange-600" />
        <KpiCard label="Libres"          val={stats.libres}    color="text-green-600"  />
        <KpiCard label="Ocupación"       val={`${stats.porcentaje.toFixed(1)}%`} color={stats.porcentaje >= 90 ? 'text-red-600' : 'text-blue-600'} />
      </div>

      {/* Selector zona */}
      <div className="flex gap-2">
        {ZONAS.map(z => (
          <Button key={z} variant={zonaActiva === z ? 'default' : 'outline'} onClick={() => setZonaActiva(z)} size="sm">
            Zona {z}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Grilla visual */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><BoxSelect className="h-4 w-4" />{ZONA_LABELS[zonaActiva]}</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <div className="flex gap-2 flex-wrap">
                  {slotsDe(zonaActiva).map(u => (
                    <button
                      key={u.codigo}
                      title={u.ocupado ? `${u.codigo}\n${u.expedienteId}` : u.codigo}
                      onClick={() => !u.ocupado && setSlotSel(u)}
                      className={[
                        'w-6 h-6 rounded text-[10px] font-mono border transition-all',
                        u.ocupado
                          ? 'bg-blue-500 text-white border-blue-600 cursor-default'
                          : slotSel?.codigo === u.codigo
                            ? 'bg-yellow-300 border-yellow-500 cursor-pointer'
                            : 'bg-gray-100 border-gray-300 hover:bg-green-100 cursor-pointer',
                      ].join(' ')}
                    >
                      {u.rack}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                  <span><span className="inline-block w-3 h-3 rounded bg-blue-500 mr-1" />Ocupado</span>
                  <span><span className="inline-block w-3 h-3 rounded bg-gray-100 border mr-1" />Libre</span>
                  <span><span className="inline-block w-3 h-3 rounded bg-yellow-300 mr-1" />Seleccionado</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Panel asignación */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Asignar Ubicación</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">Slot seleccionado:</p>
              <p className="font-mono font-bold text-sm">{slotSel?.codigo ?? '—'}</p>
              <label className="block text-xs font-medium">Expediente (recepción WMS)</label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                value={expSel}
                onChange={e => setExpSel(e.target.value)}
              >
                <option value="">Seleccionar…</option>
                {pendientesUbicar.map(e => (
                  <option key={e.id} value={e.id}>{e.id} — {e.cliente}</option>
                ))}
              </select>
              <Button className="w-full" disabled={!slotSel || !expSel} onClick={handleAsignar}>
                <Package className="mr-2 h-4 w-4" />
                Asignar
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Ocupados en zona {zonaActiva}</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {slotsDe(zonaActiva).filter(u => u.ocupado).length === 0 ? (
                  <p className="text-xs text-muted-foreground">Sin slots ocupados.</p>
                ) : slotsDe(zonaActiva).filter(u => u.ocupado).map(u => (
                  <div key={u.codigo} className="flex items-center justify-between text-xs">
                    <span className="font-mono">{u.codigo}</span>
                    <span className="text-muted-foreground">{u.expedienteId}</span>
                    <button onClick={() => handleLiberar(u.codigo, u.expedienteId)} className="text-red-500 hover:underline">
                      Liberar
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function KpiCard({ label, val, color = 'text-foreground' }) {
  return (
    <Card>
      <CardContent className="pt-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={`text-2xl font-bold mt-1 ${color}`}>{val}</p>
      </CardContent>
    </Card>
  )
}
