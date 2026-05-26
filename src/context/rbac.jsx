import { useAuthStore } from '../lib/store/auth'

/**
 * CanDo — renderiza children solo si el rol activo tiene el permiso indicado.
 * @param {{ permission: string, children: React.ReactNode, fallback?: React.ReactNode }} props
 */
export function CanDo({ permission, children, fallback = null }) {
  const can = useAuthStore(s => s.can)
  return can(permission) ? children : fallback
}
