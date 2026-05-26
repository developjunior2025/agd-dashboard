import { useMemo } from 'react'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useNotificationsStore } from '../lib/store/notifications'
import { useUbicacionesStore } from '../lib/store/ubicaciones'
import { diasEnZonaPrimaria } from '../lib/utils/abandono'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRole } from '../context/role-context'
import {
  AlertTriangle, CheckCircle2, Clock, Package, ShieldAlert,
  Truck, XCircle, FileCheck2, Anchor, Warehouse,
  Ship, MapPin, Receipt, PackageCheck,
} from 'lucide-react'

// â”€â”€ ConfiguraciÃ³n de etapas del embudo portuario â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ETAPAS = [
  { code: 'abierto',       label: 'Abierto',        icon: Anchor,      color: 'text-blue-600',    bg: 'bg-blue-50 border-blue-200' },
  { code: 'arribo',        label: 'Arribo',          icon: Anchor,      color: 'text-cyan-600',    bg: 'bg-cyan-50 border-cyan-200' },
  { code: 'cita_tos',      label: 'Cita TOS',        icon: Clock,       color: 'text-purple-600',  bg: 'bg-purple-50 border-purple-200' },
  { code: 'gate_in',       label: 'Gate-In',         icon: Package,     color: 'text-orange-600',  bg: 'bg-orange-50 border-orange-200' },
  { code: 'recepcion_wms', label: 'RecepciÃ³n WMS',   icon: Warehouse,   color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200' },
  { code: 'verificado',    label: 'Verificado',      icon: CheckCircle2,color: 'text-green-600',   bg: 'bg-green-50 border-green-200' },
  { code: 'memorizado',    label: 'Memorizado',      icon: FileCheck2,  color: 'text-teal-600',    bg: 'bg-teal-50 border-teal-200' },
  { code: 'pase_salida',   label: 'Pase de Salida',  icon: Truck,       color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
  { code: 'gate_out',      label: 'Gate-Out',        icon: Truck,       color: 'text-indigo-600',  bg: 'bg-indigo-50 border-indigo-200' },
  { code: 'soft_lock',     label: 'Soft-Lock',       icon: ShieldAlert, color: 'text-red-600',     bg: 'bg-red-50 border-red-200' },
  { code: 'cerrado',       label: 'Cerrado',         icon: CheckCircle2,color: 'text-gray-500',    bg: 'bg-gray-50 border-gray-200' },
]


function Dashboard() {
  const { role }       = useRole()
  const expedientes    = useExpedientesStore(s => s.expedientes)
  const notifs         = useNotificationsStore(s => s.items)
  const marcarLeida    = useNotificationsStore(s => s.marcarLeida)
  const ocupacion      = useUbicacionesStore(s => s.ocupacion)

  const conteo = useMemo(() => {
    const map = {}
    expedientes.forEach(e => { map[e.estado] = (map[e.estado] ?? 0) + 1 })
    return map
  }, [expedientes])

  const softLocks         = useMemo(() => expedientes.filter(e => e.audResult?.softLock), [expedientes])
  const sinSidunea        = useMemo(() => expedientes.filter(e => ['recepcion_wms','ubicado','verificado'].includes(e.estado) && !e.siduneaData), [expedientes])
  const pendGO            = useMemo(() => expedientes.filter(e => e.estado === 'pase_salida'), [expedientes])
  const alertas           = useMemo(() => expedientes.filter(e => e.semaforo === 'amarillo' || e.semaforo === 'rojo'), [expedientes])
  const enPreArribo       = useMemo(() => expedientes.filter(e => ['pre_arribo','manifestado'].includes(e.estado)), [expedientes])
  const enZP              = useMemo(() => expedientes.filter(e => e.estado === 'en_zona_primaria'), [expedientes])
  const proximosAbandono  = useMemo(() => expedientes.filter(e => e.estado === 'en_zona_primaria' && diasEnZonaPrimaria(e.fechaIngresoZP) >= 20), [expedientes])
  const pendFacturacion   = useMemo(() => expedientes.filter(e => e.estado === 'memorizado'), [expedientes])
  const depStats          = useMemo(() => ocupacion(), [ocupacion])

  const sinLeer = notifs.filter(n => !n.leida).length

  return (
    <section className='space-y-4 p-4 md:p-6'>
      {/* â”€â”€ Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
        <div>
          <h1 className='text-2xl font-black tracking-tight text-foreground'>{role.label}</h1>
          <p className='text-sm text-steel'>{role.description}</p>
        </div>
        {sinLeer > 0 && (
          <span className="flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 border border-red-200">
            <AlertTriangle size={12} />
            {sinLeer} sin leer
          </span>
        )}
      </div>

      {/* â”€â”€ KPIs operativos en tiempo real â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <ShieldAlert size={14} className="text-red-600" />
              <p className="text-xs font-semibold text-red-700 uppercase tracking-wide">Soft-Locks</p>
            </div>
            <p className="text-3xl font-black text-red-700">{softLocks.length}</p>
            <p className="text-xs text-red-600 mt-0.5">bloqueados</p>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={14} className="text-amber-600" />
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Alertas</p>
            </div>
            <p className="text-3xl font-black text-amber-700">{alertas.length}</p>
            <p className="text-xs text-amber-600 mt-0.5">semáforo ≥ amarillo</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Truck size={14} className="text-emerald-600" />
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Gate-Out</p>
            </div>
            <p className="text-3xl font-black text-emerald-700">{pendGO.length}</p>
            <p className="text-xs text-emerald-600 mt-0.5">listos para salir</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <FileCheck2 size={14} className="text-purple-600" />
              <p className="text-xs font-semibold text-purple-700 uppercase tracking-wide">Sin SIDUNEA</p>
            </div>
            <p className="text-3xl font-black text-purple-700">{sinSidunea.length}</p>
            <p className="text-xs text-purple-600 mt-0.5">sin transcripción</p>
          </CardContent>
        </Card>

        <Card className="border-sky-200 bg-sky-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Ship size={14} className="text-sky-600" />
              <p className="text-xs font-semibold text-sky-700 uppercase tracking-wide">Pre-Arribo</p>
            </div>
            <p className="text-3xl font-black text-sky-700">{enPreArribo.length}</p>
            <p className="text-xs text-sky-600 mt-0.5">manifiestos</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <MapPin size={14} className="text-yellow-700" />
              <p className="text-xs font-semibold text-yellow-700 uppercase tracking-wide">Zona Prim.</p>
            </div>
            <p className="text-3xl font-black text-yellow-700">{enZP.length}</p>
            <p className="text-xs text-yellow-600 mt-0.5">{proximosAbandono.length} próx. abandono</p>
          </CardContent>
        </Card>

        <Card className={`${depStats.porcentaje >= 90 ? 'border-red-200 bg-red-50' : 'border-blue-200 bg-blue-50'}`}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Warehouse size={14} className={depStats.porcentaje >= 90 ? 'text-red-600' : 'text-blue-600'} />
              <p className={`text-xs font-semibold uppercase tracking-wide ${depStats.porcentaje >= 90 ? 'text-red-700' : 'text-blue-700'}`}>Depósito</p>
            </div>
            <p className={`text-3xl font-black ${depStats.porcentaje >= 90 ? 'text-red-700' : 'text-blue-700'}`}>{depStats.porcentaje.toFixed(0)}%</p>
            <p className={`text-xs mt-0.5 ${depStats.porcentaje >= 90 ? 'text-red-600' : 'text-blue-600'}`}>ocupación WMS</p>
          </CardContent>
        </Card>

        <Card className="border-violet-200 bg-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Receipt size={14} className="text-violet-600" />
              <p className="text-xs font-semibold text-violet-700 uppercase tracking-wide">Facturar</p>
            </div>
            <p className="text-3xl font-black text-violet-700">{pendFacturacion.length}</p>
            <p className="text-xs text-violet-600 mt-0.5">pendientes</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Embudo de etapas portuarias ────────────────────────────────────── */}
      <Card>
        <CardHeader><CardTitle>Expedientes por etapa (17 estados E2E)</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-9">
            {ETAPAS.filter(e => e.code !== 'soft_lock').map(({ code, label, icon: Icon, color, bg }) => (
              <div key={code} className={`rounded-lg border p-3 text-center ${bg}`}>
                <Icon size={16} className={`mx-auto mb-1 ${color}`} />
                <p className={`text-2xl font-black ${color}`}>{conteo[code] ?? 0}</p>
                <p className={`text-[10px] font-semibold uppercase tracking-wide ${color}`}>{label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {/* â”€â”€ Excepciones activas â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><ShieldAlert size={16} className="text-red-500" /> Excepciones activas</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {softLocks.length === 0 && alertas.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin excepciones activas.</p>
            ) : (
              <>
                {softLocks.map(e => (
                  <div key={e.id} className="flex items-center justify-between rounded-md border border-red-200 bg-red-50 px-3 py-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-red-700">{e.id}</p>
                      <p className="text-xs text-red-600">{e.cliente}</p>
                    </div>
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 border border-red-200">SOFT-LOCK</span>
                  </div>
                ))}
                {alertas.filter(e => !e.audResult?.softLock).map(e => (
                  <div key={e.id} className="flex items-center justify-between rounded-md border border-amber-200 bg-amber-50 px-3 py-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-amber-700">{e.id}</p>
                      <p className="text-xs text-amber-600">{e.cliente}</p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">{e.semaforo?.toUpperCase()}</span>
                  </div>
                ))}
              </>
            )}
          </CardContent>
        </Card>

        {/* â”€â”€ Centro de notificaciones â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-500" /> Notificaciones
              {sinLeer > 0 && (
                <span className="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">{sinLeer}</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-72 overflow-y-auto">
            {notifs.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin notificaciones.</p>
            ) : (
              notifs.slice(0, 20).map(n => (
                <button
                  key={n.id}
                  onClick={() => marcarLeida(n.id)}
                  className={`w-full text-left rounded-md border px-3 py-2 transition-colors hover:bg-muted/40 ${
                    n.leida ? 'border-border bg-transparent opacity-60' : 'border-primary/30 bg-primary/5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">{n.titulo}</p>
                    <span className={`size-1.5 rounded-full shrink-0 ${
                      n.tipo === 'error' ? 'bg-red-500'
                      : n.tipo === 'warning' ? 'bg-amber-500'
                      : n.tipo === 'success' ? 'bg-green-500'
                      : 'bg-blue-400'
                    }`} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{n.mensaje}</p>
                  <p className="text-[10px] text-muted-foreground mt-1 font-mono">{n.fecha}{n.expedienteId ? ` Â· ${n.expedienteId}` : ''}</p>
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default Dashboard
