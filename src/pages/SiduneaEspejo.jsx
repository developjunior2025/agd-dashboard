import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useExpedientesStore } from '../lib/store/expedientes'
import { SIDUNEATranscSchema } from '../lib/fur/schemas'
import { REGIMENES_ADUANEROS } from '../lib/fur/catalogs'
import { useRole } from '../context/role-context'
import { ChevronDown, ChevronRight, FileSearch2, Plus } from 'lucide-react'

const CAMPO_LABELS = {
  nroDeclaracion: 'Número de declaración',
  pesoDeclarado: 'Peso declarado',
  bultos: 'Bultos',
  valorCIF: 'Valor CIF',
  regimen: 'Régimen',
  partidaArancelaria: 'Partida arancelaria',
  paisOrigen: 'País de origen',
  fechaDeclaracion: 'Fecha declaración',
}

const ESTADO_CFG = {
  borrador: { label: 'Borrador', cls: 'bg-slate-50 text-slate-700 border-slate-200' },
  transcrito: { label: 'Transcrito', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  verificado: { label: 'Verificado', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  memorizado: { label: 'Memorizado', cls: 'bg-teal-50 text-teal-700 border-teal-200' },
}

function getDeclaracionStatus(exp) {
  if (exp.estado === 'memorizado') return ESTADO_CFG.memorizado
  if (exp.estado === 'verificado') return ESTADO_CFG.verificado
  if (exp.siduneaData) return ESTADO_CFG.transcrito
  return ESTADO_CFG.borrador
}

function verificarExpediente(exp) {
  const errores = []
  if (!exp.siduneaData) {
    errores.push({ field: 'nroDeclaracion', message: 'No existe transcripción SIDUNEA para este expediente.' })
    return errores
  }

  const parsed = SIDUNEATranscSchema.safeParse(exp.siduneaData)
  if (!parsed.success) {
    parsed.error.issues.forEach(issue => {
      const field = issue.path?.[0]
      errores.push({ field, message: issue.message })
    })
  }

  if (!exp.recepcionWMS) {
    errores.push({ field: null, message: 'No hay recepción WMS registrada para comparar contra declaración.' })
  }

  if (exp.audResult?.softLock) {
    errores.push({ field: null, message: 'Soft-lock activo. Libere el expediente antes de verificar.' })
  }

  return errores
}

export default function SiduneaEspejo() {
  const { role } = useRole()
  const {
    expedientes,
    registrarSidunea,
    marcarVerificado,
    memorizarDocumento,
  } = useExpedientesStore()

  const [expanded, setExpanded] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [errores, setErrores] = useState([])
  const [resultMsg, setResultMsg] = useState('')

  const canCreate = ['agente', 'superadmin'].includes(role.id)

  const ordenados = useMemo(
    () => [...expedientes].sort((a, b) => a.id.localeCompare(b.id)),
    [expedientes]
  )

  const selectedExp = selectedId ? ordenados.find(e => e.id === selectedId) : null
  const isMemorizado = selectedExp?.estado === 'memorizado'

  const {
    register,
    handleSubmit,
    setFocus,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(SIDUNEATranscSchema),
    defaultValues: {
      nroDeclaracion: '',
      pesoDeclarado: '',
      bultos: '',
      valorCIF: '',
      regimen: '',
      partidaArancelaria: '',
      paisOrigen: '',
      fechaDeclaracion: '',
    },
  })

  const loadExpediente = (exp) => {
    setSelectedId(exp.id)
    setResultMsg('')
    setErrores([])
    if (exp.siduneaData) {
      Object.entries(exp.siduneaData).forEach(([k, v]) => setValue(k, v ?? ''))
    } else {
      reset({
        nroDeclaracion: '',
        pesoDeclarado: exp.pesoKg,
        bultos: Math.round(exp.m3 / 5),
        valorCIF: '',
        regimen: '',
        partidaArancelaria: '',
        paisOrigen: '',
        fechaDeclaracion: '',
      })
    }
  }

  const onSubmit = (data) => {
    if (!selectedId) return
    registrarSidunea(selectedId, data)
    setResultMsg('Transcripción SIDUNEA guardada correctamente.')
    setErrores([])
  }

  const onVerificar = (exp) => {
    const issues = verificarExpediente(exp)
    setErrores(issues)
    if (issues.length > 0) {
      setResultMsg('Se detectaron inconsistencias. Revise la lista de errores.')
      return
    }
    marcarVerificado(exp.id, 'Auditor')
    setResultMsg(`Documento ${exp.id} verificado sin errores.`)
  }

  const onMemorizar = (exp) => {
    const issues = verificarExpediente(exp)
    setErrores(issues)
    if (issues.length > 0) {
      setResultMsg('No se puede memorizar: primero debe corregir los errores de verificación.')
      return
    }
    memorizarDocumento(exp.id, 'Agente Aduanal')
    setResultMsg(`Documento ${exp.id} memorizado.`)
  }

  return (
    <section className="space-y-4 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-(--shadow-sm) sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <FileSearch2 className="text-primary shrink-0" size={22} />
          <div>
            <h1 className="text-2xl font-black tracking-tight" style={{ color: 'var(--foreground)' }}>
              SIDUNEA Espejo
            </h1>
            <p className="text-sm" style={{ color: 'var(--steel)' }}>
              Transcripción manual de declaraciones aduanales SIDUNEA World
            </p>
          </div>
        </div>
        {canCreate && (
          <Button
            className="shrink-0 rounded-full"
            onClick={() => {
              const candidato = ordenados.find(e => ['recepcion_wms', 'verificado'].includes(e.estado))
              if (candidato) loadExpediente(candidato)
            }}
          >
            <Plus size={16} />
            Nueva Declaración
          </Button>
        )}
      </div>

      {/* Disclaimer */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Aviso:</strong> Los documentos SIDUNEA Espejo son transcripciones manuales de referencia. No sustituyen los documentos oficiales emitidos por el SENIAT.
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: 'Total expedientes', value: ordenados.length },
          { label: 'Transcritos', value: ordenados.filter((d) => d.siduneaData).length },
          { label: 'Verificados', value: ordenados.filter((d) => d.estado === 'verificado').length },
          { label: 'Memorizados', value: ordenados.filter((d) => d.estado === 'memorizado').length },
        ].map(({ label, value }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <p className="text-2xl font-black" style={{ color: 'var(--foreground)' }}>{value}</p>
              <p className="text-xs" style={{ color: 'var(--steel)' }}>{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Formulario SIDUNEA */}
      {canCreate && selectedExp && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Transcripción SIDUNEA · {selectedExp.id}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isMemorizado && (
              <div className="rounded-md border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-800">
                Documento memorizado. Campos críticos bloqueados.
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Número de declaración</label>
                <Input disabled={isMemorizado} {...register('nroDeclaracion')} />
                {errors.nroDeclaracion && <p className="mt-1 text-xs text-red-600">{errors.nroDeclaracion.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Fecha de declaración</label>
                <Input type="date" disabled={isMemorizado} {...register('fechaDeclaracion')} />
                {errors.fechaDeclaracion && <p className="mt-1 text-xs text-red-600">{errors.fechaDeclaracion.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Peso declarado (kg)</label>
                <Input type="number" step="0.01" disabled={isMemorizado} {...register('pesoDeclarado')} />
                {errors.pesoDeclarado && <p className="mt-1 text-xs text-red-600">{errors.pesoDeclarado.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Bultos</label>
                <Input type="number" disabled={isMemorizado} {...register('bultos')} />
                {errors.bultos && <p className="mt-1 text-xs text-red-600">{errors.bultos.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Valor CIF</label>
                <Input type="number" step="0.01" disabled={isMemorizado} {...register('valorCIF')} />
                {errors.valorCIF && <p className="mt-1 text-xs text-red-600">{errors.valorCIF.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Régimen</label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  disabled={isMemorizado}
                  {...register('regimen')}
                >
                  <option value="">Seleccionar régimen</option>
                  {REGIMENES_ADUANEROS.map(r => (
                    <option key={r.code} value={r.code}>{r.code} - {r.label}</option>
                  ))}
                </select>
                {errors.regimen && <p className="mt-1 text-xs text-red-600">{errors.regimen.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Partida arancelaria</label>
                <Input disabled={isMemorizado} {...register('partidaArancelaria')} />
                {errors.partidaArancelaria && <p className="mt-1 text-xs text-red-600">{errors.partidaArancelaria.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">País de origen</label>
                <Input disabled={isMemorizado} {...register('paisOrigen')} />
                {errors.paisOrigen && <p className="mt-1 text-xs text-red-600">{errors.paisOrigen.message}</p>}
              </div>
              <div className="md:col-span-2">
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" disabled={isSubmitting || isMemorizado}>Guardar transcripción</Button>
                  <Button type="button" variant="outline" onClick={() => onVerificar(selectedExp)}>
                    Verificar DVA
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={selectedExp.estado !== 'verificado'}
                    onClick={() => onMemorizar(selectedExp)}
                  >
                    Memorizar
                  </Button>
                </div>
              </div>
            </form>

            {(resultMsg || errores.length > 0) && (
              <div className="rounded-lg border p-3 text-sm">
                {resultMsg && <p className="mb-2 font-medium">{resultMsg}</p>}
                {errores.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-red-700">Lista de errores</p>
                    {errores.map((err, idx) => (
                      <button
                        key={`${err.message}-${idx}`}
                        className="block w-full rounded border border-red-200 bg-red-50 px-2 py-1 text-left text-xs text-red-700 hover:bg-red-100"
                        onClick={() => {
                          if (err.field) setFocus(err.field)
                        }}
                      >
                        {(err.field && CAMPO_LABELS[err.field]) ? `${CAMPO_LABELS[err.field]}: ` : ''}{err.message}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedExp.memorizacionNro && (
              <div className="rounded-md border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-800">
                Correlativo de memorización: <strong>{selectedExp.memorizacionNro}</strong>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Declarations list */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Declaraciones registradas</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {ordenados.map((dec) => {
            const isOpen = expanded === dec.id
            const est = getDeclaracionStatus(dec)
            return (
              <div key={dec.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--border)' }}>
                {/* Row */}
                <button
                  className="w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-primary/5"
                  onClick={() => setExpanded(isOpen ? null : dec.id)}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      {isOpen
                        ? <ChevronDown size={16} className="text-primary shrink-0" />
                        : <ChevronRight size={16} className="shrink-0" style={{ color: 'var(--steel)' }} />
                      }
                      <div>
                        <p className="font-mono text-[11px] font-semibold" style={{ color: 'var(--steel)' }}>
                          {dec.id}
                        </p>
                        <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>
                          {dec.cliente}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pl-7 sm:pl-0">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${est.cls}`}>
                        {est.label}
                      </span>
                      <span className="rounded-full border border-border px-2 py-0.5 text-[11px]">{dec.tipo}</span>
                      <span className="text-xs" style={{ color: 'var(--steel)' }}>{dec.estado}</span>
                    </div>
                  </div>
                </button>

                {/* Detail */}
                {isOpen && (
                  <div
                    className="border-t px-4 pb-5 pt-4"
                    style={{ borderColor: 'var(--border)', background: 'var(--background)' }}
                  >
                    {/* Header data */}
                    <div className="mb-5 grid grid-cols-2 gap-y-3 text-sm sm:grid-cols-3">
                      {[
                        { label: 'Partida arancelaria', value: dec.siduneaData?.partidaArancelaria ?? '—' },
                        { label: 'Régimen',             value: dec.siduneaData?.regimen ?? '—' },
                        { label: 'Peso declarado',      value: dec.siduneaData?.pesoDeclarado ? `${Number(dec.siduneaData.pesoDeclarado).toLocaleString()} kg` : '—' },
                        { label: 'Valor CIF',           value: dec.siduneaData?.valorCIF ? `USD ${Number(dec.siduneaData.valorCIF).toLocaleString()}` : '—' },
                        { label: 'Memorización',        value: dec.memorizacionNro ?? 'Pendiente' },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--steel)' }}>
                            {label}
                          </p>
                          <p style={{ color: 'var(--foreground)' }}>{value}</p>
                        </div>
                      ))}
                    </div>

                    {/* SIDUNEA fields */}
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--steel)' }}>
                      Campos SIDUNEA
                    </p>
                    {!dec.siduneaData ? (
                      <p className="text-xs text-muted-foreground">Sin transcripción SIDUNEA aún.</p>
                    ) : (
                      <div className="overflow-x-auto rounded-lg border" style={{ borderColor: 'var(--border)' }}>
                        <table className="w-full text-sm">
                          <tbody>
                            {Object.entries(CAMPO_LABELS).map(([field, label], i) => (
                              <tr
                                key={field}
                                className="border-b last:border-b-0"
                                style={{ borderColor: 'var(--border)', background: i % 2 === 0 ? 'transparent' : 'var(--background)' }}
                              >
                                <td className="w-48 whitespace-nowrap px-3 py-2 text-[11px] font-semibold" style={{ color: 'var(--steel)' }}>
                                  {label}
                                </td>
                                <td className="px-3 py-2 font-mono text-xs" style={{ color: 'var(--foreground)' }}>
                                  {dec.siduneaData[field] ?? '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {canCreate && (
                      <div className="mt-4 flex gap-2">
                        <Button size="sm" className="rounded-full text-xs h-7" onClick={() => loadExpediente(dec)}>
                          {dec.siduneaData ? 'Editar transcripción' : 'Transcribir'}
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-full text-xs h-7" onClick={() => onVerificar(dec)}>
                          Verificar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full text-xs h-7"
                          disabled={dec.estado !== 'verificado'}
                          onClick={() => onMemorizar(dec)}
                        >
                          Memorizar
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>
    </section>
  )
}

