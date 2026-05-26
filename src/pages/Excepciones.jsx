import { useMemo } from 'react'
import { useExpedientesStore } from '../lib/store/expedientes'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertTriangle, ShieldAlert, Truck, FileSearch, XCircle } from 'lucide-react'

const now = () => new Date()

function diasDesde(fechaStr) {
  if (!fechaStr) return 0
  const d = new Date(fechaStr.replace(',', ''))
  if (isNaN(d)) return 0
  return Math.floor((now() - d) / 86_400_000)
}

export default function Excepciones() {
  const expedientes = useExpedientesStore(s => s.expedientes)

  const softLocks = useMemo(
    () => expedientes.filter(e => e.audResult?.softLock),
    [expedientes]
  )

  const sinSidunea = useMemo(
    () => expedientes.filter(e =>
      ['recepcion_wms', 'verificado', 'gate_in'].includes(e.estado) && !e.siduneaData
    ),
    [expedientes]
  )

  const pendGateOut = useMemo(
    () => expedientes.filter(e => e.estado === 'pase_salida'),
    [expedientes]
  )

  const pendVerif = useMemo(
    () => expedientes.filter(e => e.estado === 'recepcion_wms' && e.siduneaData && !e.audResult),
    [expedientes]
  )

  return (
    <section className='space-y-4 p-4 md:p-6'>
      <div className="rounded-lg border border-border bg-surface p-4">
        <h1 className='text-xl font-black text-foreground flex items-center gap-2'>
          <XCircle size={18} className='text-red-500' />
          Bandeja de Excepciones
        </h1>
        <p className='text-sm text-steel mt-0.5'>
          Expedientes que requieren intervención inmediata.
        </p>
      </div>

      {/* ── Soft-Locks ─────────────────────────────────────────────────────── */}
      <SectionCard
        icon={<ShieldAlert size={16} className='text-red-500' />}
        title='Soft-Locks Activos'
        count={softLocks.length}
        accentClass='border-red-200 bg-red-50'
        badgeClass='bg-red-100 text-red-700 border border-red-200'
        badgeLabel='SOFT-LOCK'
        emptyText='Sin soft-locks activos.'
        items={softLocks}
        renderDetail={e => (
          <span className='text-xs text-red-700 font-mono'>
            Δpeso {e.audResult?.deltaKg ?? '—'} kg · {e.audResult?.varianzaPesoPct?.toFixed(1) ?? '—'}%
          </span>
        )}
      />

      {/* ── Pendientes Gate-Out ────────────────────────────────────────────── */}
      <SectionCard
        icon={<Truck size={16} className='text-emerald-500' />}
        title='Pendientes de Gate-Out'
        count={pendGateOut.length}
        accentClass='border-emerald-200 bg-emerald-50'
        badgeClass='bg-emerald-100 text-emerald-700 border border-emerald-200'
        badgeLabel='PASE-SALIDA'
        emptyText='Sin pases de salida pendientes.'
        items={pendGateOut}
        renderDetail={e => (
          <span className='text-xs text-emerald-700'>
            P-SAL emitido{e.psalFecha ? `: ${e.psalFecha}` : ''}
          </span>
        )}
      />

      {/* ── Sin Transcripción SIDUNEA ──────────────────────────────────────── */}
      <SectionCard
        icon={<FileSearch size={16} className='text-purple-500' />}
        title='Sin Transcripción SIDUNEA'
        count={sinSidunea.length}
        accentClass='border-purple-200 bg-purple-50'
        badgeClass='bg-purple-100 text-purple-700 border border-purple-200'
        badgeLabel='SIN-DVA'
        emptyText='Todos los expedientes tienen SIDUNEA.'
        items={sinSidunea}
        renderDetail={e => (
          <span className='text-xs text-purple-700'>
            Estado: <strong>{e.estado}</strong>
          </span>
        )}
      />

      {/* ── Alertas FUR-AUD amarillo/rojo ──────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-base'>
            <AlertTriangle size={16} className='text-amber-500' />
            Alertas FUR-AUD
            <CountBadge count={expedientes.filter(e => ['amarillo','rojo'].includes(e.semaforo)).length} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          {expedientes.filter(e => ['amarillo','rojo'].includes(e.semaforo)).length === 0 ? (
            <p className='text-sm text-muted-foreground'>Sin alertas de semáforo activas.</p>
          ) : (
            <div className='space-y-2'>
              {expedientes.filter(e => ['amarillo','rojo'].includes(e.semaforo)).map(e => (
                <ExpRow
                  key={e.id}
                  e={e}
                  accentClass={e.semaforo === 'rojo' ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'}
                  badgeClass={e.semaforo === 'rojo' ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}
                  badgeLabel={e.semaforo?.toUpperCase()}
                  detail={
                    <span className='text-xs text-muted-foreground'>
                      {e.audResult?.alertas?.join(' · ')}
                    </span>
                  }
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}

// ── Sub-componentes ──────────────────────────────────────────────────────────

function CountBadge({ count }) {
  if (count === 0) return null
  return (
    <span className='ml-auto rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground'>
      {count}
    </span>
  )
}

function SectionCard({ icon, title, count, accentClass, badgeClass, badgeLabel, emptyText, items, renderDetail }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-base'>
          {icon}
          {title}
          <CountBadge count={count} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className='text-sm text-muted-foreground'>{emptyText}</p>
        ) : (
          <div className='space-y-2'>
            {items.map(e => (
              <ExpRow
                key={e.id}
                e={e}
                accentClass={accentClass}
                badgeClass={badgeClass}
                badgeLabel={badgeLabel}
                detail={renderDetail(e)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ExpRow({ e, accentClass, badgeClass, badgeLabel, detail }) {
  return (
    <div className={`rounded-md border px-3 py-2 flex items-center justify-between gap-2 ${accentClass}`}>
      <div className='min-w-0'>
        <p className='font-mono text-xs font-semibold'>{e.id}</p>
        <p className='text-xs text-muted-foreground truncate'>{e.cliente}</p>
        {detail}
      </div>
      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${badgeClass}`}>
        {badgeLabel}
      </span>
    </div>
  )
}
