import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { HelpCircle, FileText, Truck, Package, ClipboardList, ShieldCheck, LogOut, ArrowRight, AlertTriangle, CheckCircle2, Info } from 'lucide-react'

// ── Flujo E2E ─────────────────────────────────────────────────────────────────
const FLUJO = [
  { estado: 'abierto',       icono: ClipboardList, color: 'text-gray-500',    bg: 'bg-gray-50',    label: 'Abierto',        desc: 'Expediente creado. Se asigna BL, cliente y mercancía.' },
  { estado: 'cita_tos',      icono: ClipboardList, color: 'text-blue-500',    bg: 'bg-blue-50',    label: 'Cita TOS',       desc: 'Se agenda cita de descarga en el TOS portuario.' },
  { estado: 'arribo',        icono: Truck,         color: 'text-indigo-500',  bg: 'bg-indigo-50',  label: 'Arribo',         desc: 'Buque registra llegada al puerto. Inicio del ciclo físico.' },
  { estado: 'gate_in',       icono: LogOut,        color: 'text-violet-500',  bg: 'bg-violet-50',  label: 'Gate-In',        desc: 'Contenedor ingresa al patio de almacenamiento del WMS.' },
  { estado: 'recepcion_wms', icono: Package,       color: 'text-amber-500',   bg: 'bg-amber-50',   label: 'Recepción WMS',  desc: 'Se pesa y verifica físicamente la carga. Se lanza FUR-AUD.' },
  { estado: 'soft_lock',     icono: AlertTriangle, color: 'text-red-500',     bg: 'bg-red-50',     label: 'Soft-Lock',      desc: 'Discrepancia grave (≥8%). El despacho queda bloqueado hasta liberar por auditor.' },
  { estado: 'verificado',    icono: CheckCircle2,  color: 'text-teal-500',    bg: 'bg-teal-50',    label: 'Verificado',     desc: 'Auditor confirma cumplimiento documental y físico.' },
  { estado: 'memorizado',    icono: FileText,      color: 'text-cyan-600',    bg: 'bg-cyan-50',    label: 'Memorizado',     desc: 'Agente aduanal memoriza el documento en SIDUNEA World.' },
  { estado: 'pase_salida',   icono: ShieldCheck,   color: 'text-green-600',   bg: 'bg-green-50',   label: 'P-SAL',          desc: 'Pase de salida emitido. Mercancía autorizada a salir del recinto.' },
  { estado: 'gate_out',      icono: LogOut,        color: 'text-lime-600',    bg: 'bg-lime-50',    label: 'Gate-Out',       desc: 'Camión confirma salida física del puerto. Operación cerrada.' },
]

// ── FUR-AUD Umbrales ──────────────────────────────────────────────────────────
const UMBRALES = [
  { rango: '< 3 %',    semaforo: '🟢 Verde',    accion: 'Flujo normal. Sin alertas.' },
  { rango: '3 % – 8 %', semaforo: '🟡 Amarillo', accion: 'Alerta de discrepancia. Requiere revisión documental.' },
  { rango: '≥ 8 %',    semaforo: '🔴 Rojo',     accion: 'Soft-Lock automático. Despacho bloqueado hasta liberación por auditor.' },
]

// ── Roles y permisos ──────────────────────────────────────────────────────────
const ROLES = [
  { rol: 'Importador',    permisos: 'Ver expedientes propios, crear expedientes, consultar estado.' },
  { rol: 'Agente Aduanal',permisos: 'Todo del importador + transcribir SIDUNEA, memorizar documentos, emitir P-SAL.' },
  { rol: 'Operador AGD',  permisos: 'Registrar arribo/gate-in/gate-out, recepción WMS, citas TOS.' },
  { rol: 'Auditor',       permisos: 'Revisar FUR-AUD, activar/liberar soft-locks, marcar verificado.' },
  { rol: 'SuperAdmin',    permisos: 'Acceso completo + reset del sistema + gestión de usuarios.' },
]

// ── Glosario ──────────────────────────────────────────────────────────────────
const GLOSARIO = [
  { term: 'DVA',         def: 'Declaración de Valor en Aduana. Documento SENIAT que formaliza el valor aduanero de las mercancías importadas.' },
  { term: 'P-SAL',       def: 'Pase de Salida. Autorización electrónica que habilita la salida física de la carga del recinto portuario.' },
  { term: 'WMS',         def: 'Warehouse Management System. Sistema de gestión del almacén portuario que controla ubicaciones, pesos y movimientos físicos.' },
  { term: 'TOS',         def: 'Terminal Operating System. Sistema de operaciones de la terminal que gestiona citas de descarga, posiciones de contenedores y planificación de buques.' },
  { term: 'FUR-AUD',     def: 'Motor de auditoría AGD que calcula el porcentaje de diferencia de peso (declarado vs. pesado) y activa alertas o soft-lock según umbrales.' },
  { term: 'Soft-Lock',   def: 'Bloqueo de liberación comercial. Impide el despacho de la carga hasta que un auditor revise y libere la excepción.' },
  { term: 'Memorización',def: 'Registro formal en SIDUNEA World. El agente aduanal transfiere la transcripción local al sistema oficial del SENIAT.' },
  { term: 'SIDUNEA',     def: 'Sistema de Aduanas de la ONU (UNCTAD). En Venezuela, SIDUNEA World es el sistema oficial del SENIAT para el despacho aduanal.' },
  { term: 'BL',          def: 'Bill of Lading. Conocimiento de embarque. Documento de transporte marítimo que acredita la propiedad y descripción de la carga.' },
]

export default function Help() {
  return (
    <section className="space-y-6 p-4 md:p-6">

      {/* Header */}
      <div className="flex items-center gap-3 rounded-xl border bg-gradient-to-r from-primary/5 to-transparent p-5">
        <HelpCircle className="text-primary shrink-0" size={24} />
        <div>
          <h1 className="text-2xl font-black tracking-tight">Ayuda operativa</h1>
          <p className="text-sm text-muted-foreground">Guía del flujo portuario AGD-WMS-TOS · Ciclo Arribo → Gate-Out</p>
        </div>
      </div>

      {/* Flujo E2E */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ArrowRight size={16} className="text-primary" />
            Flujo operacional E2E
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-5">
          <div className="relative">
            {/* Línea de progreso */}
            <div className="absolute left-5 top-6 bottom-6 w-px bg-border" />
            <div className="space-y-4">
              {FLUJO.map((paso, i) => {
                const Icon = paso.icono
                return (
                  <div key={paso.estado} className="flex items-start gap-4">
                    <div className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-background ${paso.bg}`}>
                      <Icon size={16} className={paso.color} />
                    </div>
                    <div className="pt-1.5">
                      <p className="text-sm font-semibold">{i + 1}. {paso.label}</p>
                      <p className="text-xs text-muted-foreground">{paso.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FUR-AUD */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle size={16} className="text-amber-500" />
            Motor FUR-AUD · Umbrales de discrepancia de peso
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-5">
          <p className="text-xs text-muted-foreground mb-4">
            El motor compara el <strong>peso declarado en DVA</strong> contra el <strong>peso pesado en báscula WMS</strong>
            y calcula el porcentaje de diferencia.
            Fórmula: <code className="bg-muted px-1 rounded text-[11px]">|(pesado − declarado) / declarado| × 100</code>
          </p>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-4 py-2 text-left font-medium">Diferencia de peso</th>
                  <th className="px-4 py-2 text-left font-medium">Semáforo</th>
                  <th className="px-4 py-2 text-left font-medium">Acción del sistema</th>
                </tr>
              </thead>
              <tbody>
                {UMBRALES.map((u, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="px-4 py-3 font-mono text-sm">{u.rango}</td>
                    <td className="px-4 py-3">{u.semaforo}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{u.accion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Roles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CheckCircle2 size={16} className="text-green-500" />
            Roles y permisos
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-5">
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-4 py-2 text-left font-medium w-36">Rol</th>
                  <th className="px-4 py-2 text-left font-medium">Capacidades</th>
                </tr>
              </thead>
              <tbody>
                {ROLES.map((r, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="px-4 py-3 font-semibold text-xs">{r.rol}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{r.permisos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Glosario */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Info size={16} className="text-blue-500" />
            Glosario de términos
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {GLOSARIO.map((item, i) => (
              <div key={i} className="rounded-lg border bg-muted/20 p-3">
                <p className="text-xs font-bold text-primary mb-1">{item.term}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.def}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

    </section>
  )
}
