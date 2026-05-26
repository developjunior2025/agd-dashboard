import { NavLink, Outlet, useNavigate } from 'react-router'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from './components/ui/sidebar'
import {
  LayoutDashboard, FolderOpen, CalendarClock, Warehouse,
  FileSearch2, ShieldAlert, BookOpen, HelpCircle, LogOut, Settings,
  Truck, AlertOctagon, Ship, FileText, MapPin, Grid3x3, Receipt, PackageCheck,
  UserCircle2,
} from 'lucide-react'
import { useRole } from './context/role-context'
import { useAuthStore } from './lib/store/auth'
import { RoleSwitcher } from './components/role-switcher'
import { ToastCenter } from './components/notifications/ToastCenter'

// ── Grupos del sidebar agrupados por dominio ──────────────────────────────────
const SIDEBAR_GROUPS = [
  {
    label: 'OPERACIONAL',
    items: [
      { label: 'Dashboard',      path: '/',            icon: LayoutDashboard },
      { label: 'Expedientes',    path: '/expedientes', icon: FolderOpen      },
    ],
  },
  {
    label: 'PRE-INGRESO',
    items: [
      { label: 'Pre-Arribo',     path: '/pre-arribo',  icon: Ship      },
      { label: 'DUA',            path: '/dua',         icon: FileText  },
    ],
  },
  {
    label: 'TERMINAL · TOS',
    items: [
      { label: 'Citas TOS',      path: '/citas',         icon: CalendarClock },
      { label: 'Zona Primaria',  path: '/zona-primaria', icon: MapPin        },
      { label: 'Gate-Out',       path: '/gate-out',      icon: Truck         },
    ],
  },
  {
    label: 'ALMACÉN · WMS',
    items: [
      { label: 'Recepciones WMS', path: '/recepciones',  icon: Warehouse     },
      { label: 'Ubicaciones',     path: '/ubicaciones',  icon: Grid3x3       },
      { label: 'Facturación',     path: '/facturacion',  icon: Receipt       },
    ],
  },
  {
    label: 'ADUANAL',
    items: [
      { label: 'SIDUNEA Espejo', path: '/sidunea',    icon: FileSearch2  },
      { label: 'Entregas',       path: '/entregas',   icon: PackageCheck },
    ],
  },
  {
    label: 'CONTROL',
    items: [
      { label: 'Auditoría',   path: '/auditoria',   icon: ShieldAlert  },
      { label: 'Excepciones', path: '/excepciones', icon: AlertOctagon },
      { label: 'Catálogos',   path: '/catalogos',   icon: BookOpen     },
    ],
  },
]

const GENERAL_ITEMS = [
  { label: 'Mi Perfil', path: '/mi-perfil', icon: UserCircle2 },
  { label: 'Ajustes', path: '/ajustes', icon: Settings   },
  { label: 'Ayuda',   path: '/ayuda',   icon: HelpCircle },
]

function App() {
  const { role } = useRole()
  const navigate  = useNavigate()
  const user      = useAuthStore(s => s.user)
  const logout    = useAuthStore(s => s.logout)

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <SidebarProvider className="grid grid-cols-[auto_1fr]">
        <Sidebar className="p-2">
          <SidebarHeader className='flex items-center mb-4'>
            <img
              src="/minimalist-flat-vector-logo-for--puertosmart--port.svg"
              alt="PuertoSmart"
              className="h-24 w-auto object-contain"
            />
          </SidebarHeader>
          <SidebarContent>
            {SIDEBAR_GROUPS.map(group => {
              const visible = group.items.filter(i => role.menu.includes(i.path))
              if (visible.length === 0) return null
              return (
                <SidebarGroup key={group.label}>
                  <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                  <SidebarMenu>
                    {visible.map(({ label, path, icon: Icon }) => (
                      <SidebarMenuItem key={path}>
                        <NavLink className="py-1" to={path} end={path === '/'}>
                          {({ isActive }) => (
                            <SidebarMenuButton isActive={isActive}>
                              <Icon className={isActive ? 'text-primary' : ''} />
                              {label}
                            </SidebarMenuButton>
                          )}
                        </NavLink>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroup>
              )
            })}
            <SidebarGroup>
              <SidebarGroupLabel>GENERAL</SidebarGroupLabel>
              <SidebarMenu>
                {GENERAL_ITEMS.map(({ label, path, icon: Icon }) => (
                  <SidebarMenuItem key={path}>
                    <NavLink className="py-1" to={path}>
                      {({ isActive }) => (
                        <SidebarMenuButton isActive={isActive}>
                          <Icon className={isActive ? 'text-primary' : ''} />
                          {label}
                        </SidebarMenuButton>
                      )}
                    </NavLink>
                  </SidebarMenuItem>
                ))}
              <SidebarMenuItem>
                  <SidebarMenuButton className="text-primary hover:text-primary" onClick={handleLogout}>
                    <LogOut className="text-primary" />
                    Cerrar sesión
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          {user && (
            <div className="border-t border-border/50 px-3 py-2 flex items-center gap-2">
              <UserCircle2 size={28} className="shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">{user.nombre}</p>
                <p className="truncate text-[10px] text-muted-foreground">{user.email}</p>
              </div>
            </div>
          )}
          <RoleSwitcher />
        </Sidebar>
        <main className="min-w-0 bg-background">
          <SidebarTrigger className="m-4 md:hidden" />
          <Outlet />
        </main>
      </SidebarProvider>
      <ToastCenter />
    </>
  )
}

export default App
