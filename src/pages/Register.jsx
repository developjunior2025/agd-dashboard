import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useAuthStore } from '../lib/store/auth'
import { Eye, EyeOff, UserPlus, AlertCircle, CheckCircle2, Users } from 'lucide-react'

const TIPOS = [
  { value: 'importador',  label: 'Importador / Exportador' },
  { value: 'agente',      label: 'Agente Aduanal' },
  { value: 'operador',    label: 'Operador AGD / WMS' },
  { value: 'auditor',     label: 'Auditor / Fiscal' },
  { value: 'transporte',  label: 'Empresa de Transporte' },
  { value: 'patio',       label: 'Patio Logístico' },
]

export default function Register() {
  const navigate = useNavigate()
  const register = useAuthStore(s => s.register)

  const [form, setForm] = useState({
    nombre: '', razonSocial: '', rif: '', tipo: 'importador',
    email: '', telefono: '', password: '', confirmar: '',
  })
  const [showPw,  setShowPw]  = useState(false)
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const set = field => e => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const validate = () => {
    if (form.nombre.trim().length < 3)      return 'El nombre debe tener al menos 3 caracteres'
    if (form.razonSocial.trim().length < 3)  return 'La razón social debe tener al menos 3 caracteres'
    if (form.rif.trim().length < 5)          return 'Ingresa un RIF válido (ej. J-12345678-9)'
    if (!form.email.includes('@'))            return 'Correo electrónico inválido'
    if (form.password.length < 6)            return 'La contraseña debe tener al menos 6 caracteres'
    if (form.password !== form.confirmar)    return 'Las contraseñas no coinciden'
    return null
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    const err = validate()
    if (err) { setError(err); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 700))
    register(form.nombre.trim(), form.email.trim(), form.password, form.tipo)
    setLoading(false)
    navigate('/', { replace: true })
  }

  const strength = (() => {
    const pw = form.password
    if (!pw) return 0
    let s = 0
    if (pw.length >= 6)          s++
    if (pw.length >= 10)         s++
    if (/[A-Z]/.test(pw))        s++
    if (/[0-9]/.test(pw))        s++
    if (/[^A-Za-z0-9]/.test(pw)) s++
    return s
  })()

  const strengthLabel = ['', 'Muy débil', 'Débil', 'Moderada', 'Fuerte', 'Muy fuerte'][strength]
  const strengthColor = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'][strength]

  return (
    <div className="min-h-screen bg-[#0d1420] bg-gradient-to-br from-[#0d1420] via-[#1a1a2e] to-[#0d1420] flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="flex justify-center mb-8">
          <img
            src="/minimalist-flat-vector-logo-for--puertosmart--port.svg"
            alt="PuertoSmart"
            className="h-14 w-auto rounded-lg"
            style={{ filter: 'drop-shadow(0 0 12px rgba(241,92,0,0.25))' }}
          />
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 shadow-2xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f15c00]/15 text-[#f15c00]">
              <Users size={20} />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-black text-white uppercase tracking-wide">Crear cuenta</h1>
              <p className="text-xs text-white/50">Únete al sistema AGD · Puerto Smart WMS-TOS</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={lbl}>Nombre completo</label>
                <input type="text" autoComplete="name" value={form.nombre} onChange={set('nombre')} placeholder="Juan Pérez" className={inp} />
              </div>
              <div>
                <label className={lbl}>Razón social / Empresa</label>
                <input type="text" autoComplete="organization" value={form.razonSocial} onChange={set('razonSocial')} placeholder="AGD Logística C.A." className={inp} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={lbl}>RIF</label>
                <input type="text" value={form.rif} onChange={set('rif')} placeholder="J-12345678-9" className={inp} />
              </div>
              <div>
                <label className={lbl}>Tipo de usuario</label>
                <select value={form.tipo} onChange={set('tipo')} className={inp}>
                  {TIPOS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={lbl}>Correo electrónico</label>
                <input type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="usuario@empresa.ve" className={inp} />
              </div>
              <div>
                <label className={lbl}>Teléfono de contacto</label>
                <input type="tel" autoComplete="tel" value={form.telefono} onChange={set('telefono')} placeholder="+58 212 555 0000" className={inp} />
              </div>
            </div>

            <div>
              <label className={lbl}>Contraseña</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Mínimo 6 caracteres"
                  className={inp + ' pr-10'}
                />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors" tabIndex={-1}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? strengthColor : 'bg-white/10'}`} />
                    ))}
                  </div>
                  <p className="text-[11px] text-white/40">Seguridad: <span className="font-medium text-white/60">{strengthLabel}</span></p>
                </div>
              )}
            </div>

            <div>
              <label className={lbl}>Confirmar contraseña</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirmar}
                  onChange={set('confirmar')}
                  placeholder="Repetir contraseña"
                  className={inp + ' pr-10'}
                />
                {form.confirmar && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    {form.password === form.confirmar
                      ? <CheckCircle2 size={15} className="text-green-400" />
                      : <AlertCircle  size={15} className="text-red-400" />}
                  </span>
                )}
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                <AlertCircle size={14} className="shrink-0" />{error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#f15c00] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d94e00] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading
                ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                : <UserPlus size={16} />}
              {loading ? 'Creando cuenta…' : 'Registrarme'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-white/40">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-medium text-[#f15c00] hover:text-[#f15c00]/80">Iniciar sesión</Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-white/25">AGD Marketplace · PuertoSmart v2.0 · Todos los derechos reservados</p>
      </div>
    </div>
  )
}

const inp = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/25 outline-none focus:border-[#f15c00] focus:ring-1 focus:ring-[#f15c00] transition-colors [&>option]:bg-[#1a1a2e] [&>option]:text-white'
const lbl = 'mb-1.5 block text-xs font-medium text-white/70'
