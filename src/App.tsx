import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AdminGuard from './admin/AdminGuard'
import AdminLayout from './admin/AdminLayout'
import Layout from './components/Layout'
import { site } from './data/site'

const Inicio = lazy(() => import('./pages/Inicio'))
const Sobre = lazy(() => import('./pages/Sobre'))
const Servicos = lazy(() => import('./pages/Servicos'))
const Cores = lazy(() => import('./pages/Cores'))
const Estilos = lazy(() => import('./pages/Estilos'))
const Depoimentos = lazy(() => import('./pages/Depoimentos'))
const Localizacao = lazy(() => import('./pages/Localizacao'))
const Agendamento = lazy(() => import('./pages/Agendamento'))
const PaginaNaoEncontrada = lazy(() => import('./pages/PaginaNaoEncontrada'))
const AdminLoginPage = lazy(() => import('./admin/AdminLoginPage'))
const AdminBookingsPage = lazy(() => import('./admin/AdminBookingsPage'))
const AdminContactsPage = lazy(() => import('./admin/AdminContactsPage'))
const AdminContentPage = lazy(() => import('./admin/AdminContentPage'))

const pageLoading = (
  <p className="page-loading" role="status">
    Carregando…
  </p>
)

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="sobre" element={<Sobre />} />
        <Route path="servicos" element={<Servicos />} />
        <Route path="cores" element={<Cores />} />
        <Route path="estilos" element={<Estilos />} />
        <Route path="depoimentos" element={<Depoimentos />} />
        <Route path="localizacao" element={<Localizacao />} />
        <Route path="agendamento" element={<Agendamento />} />
        {site.pages.map((page) => (
          <Route
            key={page.path}
            path={page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`}
            element={<Navigate to={page.path} replace />}
          />
        ))}
        <Route path="*" element={<PaginaNaoEncontrada />} />
      </Route>
      <Route
        path="/admin/login"
        element={
          <Suspense fallback={pageLoading}>
            <AdminLoginPage />
          </Suspense>
        }
      />
      <Route path="/admin" element={<AdminGuard />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/bookings" replace />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="contacts" element={<AdminContactsPage />} />
          <Route path="content" element={<AdminContentPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
