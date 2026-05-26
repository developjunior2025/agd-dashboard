import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import {
  Building2, FileText, CheckSquare, Package,
  ImageIcon, Navigation, Save, AlertCircle, CheckCircle2, ArrowLeft, X,
} from 'lucide-react'
import { useAuthStore } from '@/lib/store/auth'
import { getProfileByOwner, saveProfile, buildProfile } from '@/lib/profiles'

const STORE_TYPES = ['AGD', 'Patio', 'Transporte', 'Zona Franca', 'Zona Primaria', 'Agente Aduanal']

const CITIES = [
  'Puerto Cabello', 'La Guaira', 'Valencia', 'Maracaibo', 'Barquisimeto',
  'Caracas', 'Maracay', 'Ciudad Guayana', 'Barcelona', 'Maturín',
  'Cumaná', 'Porlamar', 'Punto Fijo',
]

const ALL_SERVICES = [
  'ALMACENAJE', 'DESPACHO', 'ROMANA', 'AFORO', 'HAZMAT', 'REFRIGERADO',
  'PATIO', 'PATIO CONTENEDORES', 'TRANSPORTE', 'CONSOLIDACIÓN',
  'PALLETIZADO', 'FUMIGACIÓN', 'MANLEVA', 'GESTIÓN ADUANAL',
]

const empty = {
  name: '', type: STORE_TYPES[0], city: `${CITIES[0]}, VE`,
  address: '', phone: '', description: '', services: [],
  capacityM2: '', scaleTon: '', lat: '', lng: '',
  imageUrls: ['', '', '', ''],
}

const inputCls = 'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors'
const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5'

function Section({ icon, title, children }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary">
          {icon}
        </span>
        <h2 className="text-sm font-bold uppercase tracking-wide text-foreground">
          {title}
        </h2>
      </div>
      {children}
    </div>
  )
}

export default function MiPerfil() {
  const navigate  = useNavigate()
  const user      = useAuthStore(s => s.user)

  const [form,    setForm]    = useState(empty)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error,   setError]   = useState('')
  const [isEdit,  setIsEdit]  = useState(false)

  useEffect(() => {
    if (!user) return
    const existing = getProfileByOwner(user.id)
    if (existing) {
      setIsEdit(true)
      setForm({
        name:        existing.name,
        type:        existing.type,
        city:        existing.city,
        address:     existing.address ?? '',
        phone:       existing.phone   ?? '',
        description: existing.description ?? '',
        services:    existing.services ?? [],
        capacityM2:  existing.capacityM2 ?? '',
        scaleTon:    existing.scaleTon  ?? '',
        lat:         existing.lat !== undefined ? String(existing.lat) : '',
        lng:         existing.lng !== undefined ? String(existing.lng) : '',
        imageUrls:   [...(existing.images ?? []), ...Array(4).fill('')].slice(0, 4),
      })
    } else {
      // Pre-fill name from the user's company name if available
      setForm(f => ({ ...f, name: user.nombre ?? '' }))
    }
  }, [])

  function set(field) {
    return (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  function toggleService(svc) {
    setForm(prev => ({
      ...prev,
      services: prev.services.includes(svc)
        ? prev.services.filter(s => s !== svc)
        : [...prev.services, svc],
    }))
  }

  function setImageUrl(idx, value) {
    setForm(prev => {
      const urls = [...prev.imageUrls]
      urls[idx] = value
      return { ...prev, imageUrls: urls }
    })
  }

  function validate() {
    if (!form.name.trim())                                   return 'El nombre del operador es obligatorio'
    if (!form.address.trim())                                return 'La dirección es obligatoria'
    if (!form.description.trim() || form.description.length < 20)
                                                             return 'La descripción debe tener al menos 20 caracteres'
    if (form.services.length === 0)                          return 'Selecciona al menos un servicio'
    if (form.lat && isNaN(parseFloat(form.lat)))             return 'Latitud inválida'
    if (form.lng && isNaN(parseFloat(form.lng)))             return 'Longitud inválida'
    return null
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const err = validate()
    if (err) { setError(err); return }

    setLoading(true)
    await new Promise(r => setTimeout(r, 500))

    const existing = getProfileByOwner(user.id) ?? undefined
    const profile  = buildProfile(form, user, existing)
    saveProfile(profile)

    setLoading(false)
    setSuccess(true)
  }

  return (
    <section className="space-y-4 p-4 md:p-6 max-w-3xl">
      {/* Page header */}
      <div className="flex items-center justify-between rounded-lg border border-border bg-surface p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-0.5">
            Directorio público
          </p>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            {isEdit ? 'Editar mi perfil' : 'Crear mi perfil'}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Visible en{' '}
            <a
              href="http://localhost:5174/directorio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              PuertoSmart Directorio
            </a>
          </p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={14} />
          Volver
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* ── 1. Información básica ── */}
        <Section icon={<Building2 size={15} />} title="Información básica">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelCls}>Nombre del operador *</label>
              <input className={inputCls} placeholder="Ej. Almacén Central del Puerto"
                value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className={labelCls}>Tipo de operador *</label>
              <select className={inputCls} value={form.type} onChange={set('type')}>
                {STORE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Ciudad *</label>
              <select className={inputCls} value={form.city} onChange={set('city')}>
                {CITIES.map(c => (
                  <option key={c} value={`${c}, VE`}>{c}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Dirección *</label>
              <input className={inputCls} placeholder="Ej. Av. Principal, Zona Portuaria, Galpón 5"
                value={form.address} onChange={set('address')} />
            </div>
            <div>
              <label className={labelCls}>Teléfono</label>
              <input className={inputCls} placeholder="+58 241-555-0000"
                value={form.phone} onChange={set('phone')} />
            </div>
          </div>
        </Section>

        {/* ── 2. Descripción ── */}
        <Section icon={<FileText size={15} />} title="Descripción">
          <label className={labelCls}>Describe tu operación *</label>
          <textarea className={`${inputCls} resize-none`} rows={5}
            placeholder="Describe los servicios, infraestructura, certificaciones y ventajas competitivas..."
            value={form.description} onChange={set('description')} />
          <p className="mt-1 text-[11px] text-muted-foreground">
            {form.description.length} / mínimo 20 caracteres
          </p>
        </Section>

        {/* ── 3. Servicios ── */}
        <Section icon={<CheckSquare size={15} />} title="Servicios que ofreces">
          <p className={`${labelCls} mb-3`}>Selecciona todos los que apliquen *</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ALL_SERVICES.map(svc => {
              const active = form.services.includes(svc)
              return (
                <button key={svc} type="button" onClick={() => toggleService(svc)}
                  className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-all text-left"
                  style={{
                    borderColor: active ? 'var(--primary)' : 'var(--border)',
                    background:  active ? 'color-mix(in srgb, var(--primary) 10%, transparent)' : 'var(--surface)',
                    color:       active ? 'var(--primary)' : 'var(--foreground)',
                  }}
                >
                  {active
                    ? <CheckSquare size={13} className="shrink-0" />
                    : <div className="w-[13px] h-[13px] rounded border border-border shrink-0" />
                  }
                  {svc}
                </button>
              )
            })}
          </div>
        </Section>

        {/* ── 4. Capacidad ── */}
        <Section icon={<Package size={15} />} title="Capacidad operativa">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Área / Capacidad (m²)</label>
              <input className={inputCls} placeholder="Ej. 12,000 m²"
                value={form.capacityM2} onChange={set('capacityM2')} />
            </div>
            <div>
              <label className={labelCls}>Capacidad en báscula</label>
              <input className={inputCls} placeholder="Ej. hasta 40 ton"
                value={form.scaleTon} onChange={set('scaleTon')} />
            </div>
          </div>
        </Section>

        {/* ── 5. Fotos ── */}
        <Section icon={<ImageIcon size={15} />} title="Imágenes (URLs)">
          <p className={`${labelCls} mb-3`}>Hasta 4 imágenes de tu instalación</p>
          <div className="flex flex-col gap-3">
            {form.imageUrls.map((url, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <ImageIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input className={`${inputCls} pl-9`}
                    placeholder={idx === 0 ? 'URL imagen principal...' : `URL imagen ${idx + 1}...`}
                    value={url} onChange={e => setImageUrl(idx, e.target.value)} />
                </div>
                {url && (
                  <button type="button" onClick={() => setImageUrl(idx, '')}
                    className="text-muted-foreground hover:text-foreground transition-colors">
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {form.imageUrls.some(Boolean) && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {form.imageUrls.filter(Boolean).map((url, idx) => (
                <img key={idx} src={url} alt={`preview ${idx + 1}`}
                  className="h-16 w-24 rounded-lg object-cover border border-border"
                  onError={e => { e.target.style.display = 'none' }} />
              ))}
            </div>
          )}
        </Section>

        {/* ── 6. Coordenadas ── */}
        <Section icon={<Navigation size={15} />} title="Coordenadas GPS">
          <p className="text-xs text-muted-foreground mb-3">
            Opcional — permite mostrar la operación en el mapa del directorio.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Latitud</label>
              <input className={inputCls} placeholder="Ej. 10.479"
                value={form.lat} onChange={set('lat')} />
            </div>
            <div>
              <label className={labelCls}>Longitud</label>
              <input className={inputCls} placeholder="Ej. -68.018"
                value={form.lng} onChange={set('lng')} />
            </div>
          </div>
        </Section>

        {/* Error / Success */}
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle size={15} className="shrink-0" />
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-50 px-4 py-3 text-sm text-green-700">
            <CheckCircle2 size={15} className="shrink-0" />
            Perfil guardado correctamente. Visible en el directorio de PuertoSmart.
          </div>
        )}

        <button
          type="submit"
          disabled={loading || success}
          className="w-full py-3 rounded-xl text-sm font-bold uppercase tracking-wide text-white transition-opacity disabled:opacity-50"
          style={{ background: 'var(--primary)' }}
        >
          {loading ? 'Guardando…' : (
            <span className="flex items-center justify-center gap-2">
              <Save size={15} />
              {isEdit ? 'Actualizar perfil' : 'Publicar perfil'}
            </span>
          )}
        </button>
      </form>
    </section>
  )
}
