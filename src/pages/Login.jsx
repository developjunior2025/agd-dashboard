import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useAuthStore } from '../lib/store/auth'
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react'

const DEMO_ACCOUNTS = [
  { email: 'importador@agd.ve', label: 'Importador'     },
  { email: 'agente@agd.ve',     label: 'Agente Aduanal' },
  { email: 'operador@agd.ve',   label: 'Operador WMS'   },
  { email: 'auditor@agd.ve',    label: 'Auditor'        },
  { email: 'admin@agd.ve',      label: 'Super Admin'    },
]

export default function Login() {
  const navigate    = useNavigate()
  const login       = useAuthStore(s => s.login)

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    const result = login(email.trim(), password)
    setLoading(false)
    if (!result.ok) { setError(result.error); return }
    navigate('/', { replace: true })
  }

  const fillDemo = (email) => {
    setEmail(email)
    setPassword('agd123')
    setError('')
  }

  return (
    <div className="min-h-screen bg-[#0d1420] bg-gradient-to-br from-[#0d1420] via-[#1a1a2e] to-[#0d1420] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img
            src="/minimalist-flat-vector-logo-for--puertosmart--port.svg"
            alt="PuertoSmart"
            className="h-14 w-auto rounded-lg"
            style={{ filter: 'drop-shadow(0 0 12px rgba(241,92,0,0.25))' }}
          />
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 shadow-2xl">
          <div className="mb-6 text-center">
            <h1 className="font-heading text-3xl font-black text-white uppercase tracking-wide">Iniciar sesión</h1>
            <p className="mt-1 text-sm text-white/50">Sistema AGD · Puerto Smart WMS-TOS</p>
          </div>

          {/* Cuentas demo */}
          <div className="mb-6">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-white/40">Cuentas de demostración</p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_ACCOUNTS.map(a => (
                <button
                  key={a.email}
                  type="button"
                  onClick={() => fillDemo(a.email)}
                  className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] text-white/70 hover:border-[#f15c00] hover:text-[#f15c00] transition-colors"
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/70">Correo electrónico</label>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="usuario@agd.ve"
                required
                className={inputCls}
              />
            </div>

            {/* Contraseña */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/70">Contraseña</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                <AlertCircle size={14} className="shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#f15c00] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d94e00] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <LogIn size={16} />
              )}
              {loading ? 'Verificando…' : 'Entrar al sistema'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-white/40">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="font-medium text-[#f15c00] hover:text-[#f15c00]/80">
              Crear cuenta
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-white/25">
          AGD Marketplace · PuertoSmart v2.0 · Todos los derechos reservados
        </p>
      </div>
    </div>
  )
}

const inputCls = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/25 outline-none focus:border-[#f15c00] focus:ring-1 focus:ring-[#f15c00] transition-colors'
