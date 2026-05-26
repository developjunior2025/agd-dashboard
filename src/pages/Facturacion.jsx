import { useState } from 'react'
import { useExpedientesStore } from '../lib/store/expedientes'
import { useNotificationsStore } from '../lib/store/notifications'
import { useAuthStore } from '../lib/store/auth'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Receipt, CheckCircle, Calculator } from 'lucide-react'

// Tarifas USD por día según tipo de contenedor (3 días libres)
const TARIFAS = [
  { tipo: '20DC', label: "20' Dry", tarifa: 8 },
  { tipo: '40DC', label: "40' Dry", tarifa: 12 },
  { tipo: '40HC', label: "40' High Cube", tarifa: 14 },
  { tipo: '20RF', label: "20' Reefer", tarifa: 18 },
  { tipo: '40RF', label: "40' Reefer", tarifa: 28 },
]
const DIAS_LIBRES = 3
const IVA = 0.16

function calcFactura(exp) {
  const dias   = exp.recepcionWMS?.diasAlmacenaje ?? 7
  const tipo   = exp.recepcionWMS?.tipoCarga ?? '20DC'
  const tarifa = TARIFAS.find(t => t.tipo === tipo)?.tarifa ?? 8
  const diasCobro  = Math.max(0, dias - DIAS_LIBRES)
  const subtotal   = diasCobro * tarifa
  const ivaVal     = subtotal * IVA
  const total      = subtotal + ivaVal
  return { dias, diasCobro, tarifa, subtotal, ivaVal, total, tipo }
}

export default function Facturacion() {
  const expedientes  = useExpedientesStore(s => s.expedientes)
  const emitirFactura = useExpedientesStore(s => s.emitirFactura)
  const push         = useNotificationsStore(s => s.push)
  const can          = useAuthStore(s => s.can)

  const [confirmId, setConfirmId] = useState(null)

  const pendientes = expedientes.filter(e => e.estado === 'memorizado')
  const emitidas   = expedientes.filter(e => e.facturaData)

  const handleEmitir = (exp) => {
    const f = calcFactura(exp)
    const facturaData = {
      ...f,
      nroFactura: `FAC-${Date.now().toString().slice(-6)}`,
      fechaEmision: new Date().toISOString(),
      expedienteId: exp.id,
    }
    emitirFactura(exp.id, facturaData)
    push({ tipo: 'success', titulo: 'Factura emitida', mensaje: `${exp.id} — USD ${f.total.toFixed(2)} (${f.diasCobro}d cobrados)`, expedienteId: exp.id })
    setConfirmId(null)
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Receipt className="h-7 w-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Facturación de Almacenaje</h1>
          <p className="text-sm text-muted-foreground">Cálculo automático: días × tarifa USD — {DIAS_LIBRES} días libres + IVA {IVA * 100}%</p>
        </div>
      </div>

      {/* Tabla de tarifas */}
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Calculator className="h-4 w-4" />Tarifas USD/día (después de {DIAS_LIBRES} días libres)</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {TARIFAS.map(t => (
              <div key={t.tipo} className="rounded-md border p-3 text-center min-w-[80px]">
                <p className="text-xs text-muted-foreground">{t.label}</p>
                <p className="text-lg font-bold">${t.tarifa}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pendientes de facturar */}
      <Card>
        <CardHeader><CardTitle>Pendientes de facturar ({pendientes.length})</CardTitle></CardHeader>
        <CardContent>
          {pendientes.length === 0 ? (
            <p className="text-center py-10 text-sm text-muted-foreground">No hay expedientes en estado memorizado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="py-2 text-left font-medium">Expediente</th>
                    <th className="py-2 text-left font-medium">Cliente</th>
                    <th className="py-2 text-left font-medium">Tipo</th>
                    <th className="py-2 text-right font-medium">Días</th>
                    <th className="py-2 text-right font-medium">Cobro</th>
                    <th className="py-2 text-right font-medium">Subtotal</th>
                    <th className="py-2 text-right font-medium">IVA</th>
                    <th className="py-2 text-right font-medium">Total</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {pendientes.map(e => {
                    const f = calcFactura(e)
                    return (
                      <tr key={e.id} className="border-b last:border-0">
                        <td className="py-2 font-medium">{e.id}</td>
                        <td className="py-2 text-muted-foreground max-w-[140px] truncate">{e.cliente}</td>
                        <td className="py-2 text-xs">{f.tipo}</td>
                        <td className="py-2 text-right">{f.dias}d</td>
                        <td className="py-2 text-right">{f.diasCobro}d</td>
                        <td className="py-2 text-right">USD {f.subtotal.toFixed(2)}</td>
                        <td className="py-2 text-right text-muted-foreground">USD {f.ivaVal.toFixed(2)}</td>
                        <td className="py-2 text-right font-bold">USD {f.total.toFixed(2)}</td>
                        <td className="py-2">
                          {can('factura:emitir') || can('*') ? (
                            confirmId === e.id ? (
                              <div className="flex gap-1">
                                <Button size="sm" onClick={() => handleEmitir(e)}>Confirmar</Button>
                                <Button size="sm" variant="ghost" onClick={() => setConfirmId(null)}>✕</Button>
                              </div>
                            ) : (
                              <Button size="sm" variant="outline" onClick={() => setConfirmId(e.id)}>
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Emitir
                              </Button>
                            )
                          ) : <span className="text-xs text-muted-foreground">Sin permiso</span>}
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

      {/* Historial emitidas */}
      {emitidas.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Facturas emitidas ({emitidas.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {emitidas.map(e => (
                <div key={e.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <span className="font-medium">{e.facturaData?.nroFactura}</span>
                  <span className="text-muted-foreground">{e.id} — {e.cliente}</span>
                  <span className="font-bold text-green-700">USD {e.facturaData?.total?.toFixed(2)}</span>
                  <span className="text-xs text-muted-foreground">{new Date(e.facturaData?.fechaEmision).toLocaleDateString('es-VE')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
