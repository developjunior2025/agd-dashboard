// ── FUR-AUD Thresholds ────────────────────────────────────────────────────────
export const AUD_VARIANZA_AMARILLO = 0.03  // 3%  → alerta amarilla
export const AUD_VARIANZA_ROJO     = 0.08  // 8%  → soft-lock rojo

// ── Catálogos del sistema ─────────────────────────────────────────────────────
export const REGIMENES_ADUANEROS = [
  { code: '01', label: 'Importación Definitiva' },
  { code: '02', label: 'Exportación Definitiva' },
  { code: '03', label: 'Admisión Temporal' },
  { code: '04', label: 'Exportación Temporal' },
  { code: '05', label: 'Zona Franca' },
  { code: '06', label: 'Tránsito Aduanero' },
]

export const ESTADOS_EXPEDIENTE = [
  { code: 'abierto',       label: 'Abierto',         color: 'bg-blue-100 text-blue-800' },
  { code: 'arribo',        label: 'Arribo',          color: 'bg-cyan-100 text-cyan-800' },
  { code: 'cita_tos',      label: 'Cita TOS',        color: 'bg-purple-100 text-purple-800' },
  { code: 'gate_in',       label: 'Gate-In',         color: 'bg-orange-100 text-orange-800' },
  { code: 'recepcion_wms', label: 'Recepción WMS',   color: 'bg-amber-100 text-amber-800' },
  { code: 'soft_lock',     label: 'Soft-Lock',       color: 'bg-red-100 text-red-800' },
  { code: 'verificado',    label: 'Verificado',      color: 'bg-green-100 text-green-800' },
  { code: 'memorizado',    label: 'Memorizado',      color: 'bg-teal-100 text-teal-800' },
  { code: 'pase_salida',   label: 'Pase de Salida',  color: 'bg-emerald-100 text-emerald-800' },
  { code: 'gate_out',      label: 'Gate-Out',        color: 'bg-indigo-100 text-indigo-800' },
  { code: 'cerrado',       label: 'Cerrado',         color: 'bg-gray-100 text-gray-800' },
]

export const MUELLES = [
  { code: 'M1', label: 'Muelle 1 – Norte' },
  { code: 'M2', label: 'Muelle 2 – Sur' },
  { code: 'M3', label: 'Muelle 3 – Este' },
  { code: 'M4', label: 'Muelle 4 – Oeste' },
  { code: 'M5', label: 'Muelle 5 – Contenedores' },
]

export const TIPOS_CARGA = [
  { code: 'contenedor_20', label: 'Contenedor 20"' },
  { code: 'contenedor_40', label: 'Contenedor 40"' },
  { code: 'granel_solido', label: 'Granel Sólido' },
  { code: 'granel_liquido', label: 'Granel Líquido' },
  { code: 'carga_general', label: 'Carga General' },
  { code: 'rodante',       label: 'Carga Rodante (RoRo)' },
  { code: 'refrigerado',   label: 'Refrigerado' },
  { code: 'peligroso',     label: 'Carga Peligrosa (IMO)' },
]

export const TIPOS_EXPEDIENTE = [
  { code: 'importacion', label: 'Importación' },
  { code: 'exportacion', label: 'Exportación' },
  { code: 'transito',    label: 'Tránsito' },
  { code: 'zona_franca', label: 'Zona Franca' },
]
