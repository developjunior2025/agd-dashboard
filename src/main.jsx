import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { RoleProvider } from './context/role-context'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { useAuthStore } from './lib/store/auth'

const Dashboard       = lazy(() => import('./pages/Dashboard'))
const Expedientes     = lazy(() => import('./pages/Expedientes'))
const CitasTOS        = lazy(() => import('./pages/CitasTOS'))
const Auditoria       = lazy(() => import('./pages/Auditoria'))
const RecepcionesWMS  = lazy(() => import('./pages/RecepcionesWMS'))
const SiduneaEspejo   = lazy(() => import('./pages/SiduneaEspejo'))
const GateOut         = lazy(() => import('./pages/GateOut'))
const Excepciones     = lazy(() => import('./pages/Excepciones'))
const Catalogos       = lazy(() => import('./pages/Settings'))
const Ayuda           = lazy(() => import('./pages/Help'))
const PreArribo       = lazy(() => import('./pages/PreArribo'))
const DUA             = lazy(() => import('./pages/DUA'))
const ZonaPrimaria    = lazy(() => import('./pages/ZonaPrimaria'))
const Ubicaciones     = lazy(() => import('./pages/Ubicaciones'))
const Facturacion     = lazy(() => import('./pages/Facturacion'))
const Entregas        = lazy(() => import('./pages/Entregas'))
const Login           = lazy(() => import('./pages/Login'))
const Register        = lazy(() => import('./pages/Register'))
const MiPerfil        = lazy(() => import('./pages/MiPerfil'))

const PageLoader = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
  </div>
)

// Guard: redirige a /login si no autenticado
function RequireAuth({ children }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

const clientRouter = createBrowserRouter([
  {
    path: "/login",
    element: <Suspense fallback={<PageLoader />}><Login /></Suspense>
  },
  {
    path: "/registro",
    element: <Suspense fallback={<PageLoader />}><Register /></Suspense>
  },
  {
    path: "/",
    element: <RequireAuth><App /></RequireAuth>,
    children: [
      {
        index: true,
        element: <Suspense fallback={<PageLoader />}><Dashboard /></Suspense>
      },
      {
        path: "expedientes",
        element: <Suspense fallback={<PageLoader />}><Expedientes /></Suspense>
      },
      {
        path: "citas",
        element: <Suspense fallback={<PageLoader />}><CitasTOS /></Suspense>
      },
      {
        path: "recepciones",
        element: <Suspense fallback={<PageLoader />}><RecepcionesWMS /></Suspense>
      },
      {
        path: "sidunea",
        element: <Suspense fallback={<PageLoader />}><SiduneaEspejo /></Suspense>
      },
      {
        path: "gate-out",
        element: <Suspense fallback={<PageLoader />}><GateOut /></Suspense>
      },
      {
        path: "auditoria",
        element: <Suspense fallback={<PageLoader />}><Auditoria /></Suspense>
      },
      {
        path: "excepciones",
        element: <Suspense fallback={<PageLoader />}><Excepciones /></Suspense>
      },
      {
        path: "catalogos",
        element: <Suspense fallback={<PageLoader />}><Catalogos /></Suspense>
      },
      {
        path: "ajustes",
        element: <Suspense fallback={<PageLoader />}><Catalogos /></Suspense>
      },
      {
        path: "ayuda",
        element: <Suspense fallback={<PageLoader />}><Ayuda /></Suspense>
      },
      {
        path: "pre-arribo",
        element: <Suspense fallback={<PageLoader />}><PreArribo /></Suspense>
      },
      {
        path: "dua",
        element: <Suspense fallback={<PageLoader />}><DUA /></Suspense>
      },
      {
        path: "zona-primaria",
        element: <Suspense fallback={<PageLoader />}><ZonaPrimaria /></Suspense>
      },
      {
        path: "ubicaciones",
        element: <Suspense fallback={<PageLoader />}><Ubicaciones /></Suspense>
      },
      {
        path: "facturacion",
        element: <Suspense fallback={<PageLoader />}><Facturacion /></Suspense>
      },
      {
        path: "entregas",
        element: <Suspense fallback={<PageLoader />}><Entregas /></Suspense>
      },
      {
        path: "mi-perfil",
        element: <Suspense fallback={<PageLoader />}><MiPerfil /></Suspense>
      }
    ]
  }
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RoleProvider>
      <RouterProvider router={clientRouter} />
    </RoleProvider>
  </StrictMode>,
)
