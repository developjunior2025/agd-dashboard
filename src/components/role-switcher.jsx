import { useRole, ROLES } from '../context/role-context'

export function RoleSwitcher() {
  const { role, setRole } = useRole()

  return (
    <div className="px-2 pb-3">
      <p
        className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-widest"
        style={{ color: 'var(--muted-foreground)' }}
      >
        Rol activo
      </p>
      <div
        className="flex items-center gap-2 rounded-md border px-2 py-1.5"
        style={{ borderColor: 'var(--border)', background: 'var(--background)' }}
      >
        <span
          className="inline-block h-2 w-2 shrink-0 rounded-full"
          style={{ background: role.color }}
        />
        <select
          value={role.id}
          onChange={(e) => setRole(ROLES.find((r) => r.id === e.target.value))}
          className="w-full bg-transparent text-xs font-medium focus:outline-none"
          style={{ color: 'var(--foreground)' }}
        >
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
