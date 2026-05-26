import { useEffect } from 'react'
import { useNotificationsStore } from '../../lib/store/notifications'
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react'

const TIPO_CFG = {
  success: { icon: CheckCircle2, cls: 'border-green-300 bg-green-50 text-green-800', bar: 'bg-green-500' },
  warning: { icon: AlertTriangle, cls: 'border-amber-300 bg-amber-50 text-amber-800', bar: 'bg-amber-500' },
  error:   { icon: XCircle,      cls: 'border-red-300 bg-red-50 text-red-800',       bar: 'bg-red-500' },
  info:    { icon: Info,         cls: 'border-blue-300 bg-blue-50 text-blue-800',     bar: 'bg-blue-500' },
}

export function ToastCenter() {
  const toasts          = useNotificationsStore(s => s.toasts)
  const dismiss         = useNotificationsStore(s => s.dismissToast)
  const purgeExpired    = useNotificationsStore(s => s.purgeExpiredToasts)

  // Purgar expirados cada 500 ms
  useEffect(() => {
    const id = setInterval(purgeExpired, 500)
    return () => clearInterval(id)
  }, [purgeExpired])

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      {toasts.map(t => {
        const cfg = TIPO_CFG[t.tipo] ?? TIPO_CFG.info
        const Icon = cfg.icon
        return (
          <div key={t.id} className={`relative overflow-hidden rounded-lg border shadow-lg px-4 py-3 flex items-start gap-3 ${cfg.cls}`}>
            <div className={`absolute bottom-0 left-0 h-0.5 w-full ${cfg.bar}`} />
            <Icon size={16} className="mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold leading-tight">{t.titulo}</p>
              {t.mensaje && <p className="text-xs mt-0.5 opacity-80 truncate">{t.mensaje}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="shrink-0 opacity-60 hover:opacity-100">
              <X size={13} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
