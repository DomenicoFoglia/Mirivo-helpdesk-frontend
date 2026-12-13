import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/auth/Login'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'
import { adminNavItems } from './navigation/adminNav'
import { agentNavItems } from './navigation/agentNav'
import { userNavItems } from './navigation/userNav'
import useAuthStore from './store/authStore'
import { getMeApi } from './api/user'
import { Toaster } from "react-hot-toast"
import api from './api/axios'
import LevelRoute from './components/LevelRoute'
import Spinner from './components/Spinner'
import ErrorBoundary from './components/ErrorBoundary'

const UserDashboard = lazy(() => import('./pages/user/Dashboard'));
const AgentDashboard = lazy(() => import('./pages/agent/Dashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AppShell = lazy(() => import('./components/layout/AppShell'))
const Register = lazy(() => import('./pages/auth/Register'))
const InviteRegister = lazy(() => import('./pages/auth/InviteRegister'))
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'))
const ForgotPassword = lazy(() => import('./pages/auth/ForgetPassword'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Profile = lazy(() => import('./pages/shared/Profile'))
const Faqs = lazy(() => import('./pages/shared/Faqs'))
const UserTicket = lazy(() => import('./pages/user/UserTicket'))
const UserTickets = lazy(() => import('./pages/user/UserTickets'))
const AgentTicket = lazy(() => import('./pages/agent/AgentTicket'))
const AgentTicketList = lazy(() => import('./pages/agent/AgentTicketList'))
const AvailableTickets = lazy(() => import('./pages/agent/AvailableTickets'))
const EscalatedTickets = lazy(() => import('./pages/agent/EscalatedTickets'))
const AdminTicket = lazy(() => import('./pages/admin/AdminTicket'))
const AdminTicketList = lazy(() => import('./pages/admin/AdminTicketList'))
const AdminCategory = lazy(() => import('./pages/admin/AdminCategory'))
const Invitations = lazy(() => import('./pages/admin/Invitations'))
const AdminAgents = lazy(() => import('./pages/admin/AdminAgents'))
const AdminEndUsers = lazy(() => import('./pages/admin/AdminEndUsers'))
const AdminUserDetail = lazy(() => import('./pages/admin/AdminUserDetail'))
const AdminFaqs = lazy(() => import('./pages/admin/AdminFaqs'))

function App() {
  const setUser = useAuthStore((state) => state.setUser)
  const [bootstrapping, setBootstrapping] = useState(true)

  useEffect(() => {
    api.get('/sanctum/csrf-cookie', { baseURL: import.meta.env.VITE_API_URL })
        .then(() => getMeApi())
        .then((response) => setUser(response.data))
        .catch(() => {/* utente non loggato, normale */})
        .finally(() => setBootstrapping(false))
  }, [setUser]);

  if (bootstrapping) return null

  return (
    <>
      {/* Toaster */}
      <Toaster position="top-right" />

      {/* Rotte */}
      <ErrorBoundary>
        <Suspense fallback={<Spinner />}>
          <Routes>
            {/* Pubbliche */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/invite/:token" element={<InviteRegister />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Protette */}
            <Route element={<ProtectedRoute />}>
              <Route element={<RoleRoute allowedRole="user" />}>
                <Route element= {<AppShell navItems={userNavItems} />}>
                  <Route path="/user/dashboard" element={<UserDashboard />} />
                  <Route path="/user/ticket/:id" element={<UserTicket />} />
                  <Route path="/user/profile" element={<Profile />} />
                  <Route path="/user/faqs" element={<Faqs />} />
                  <Route path="/user/tickets" element={<UserTickets />} />
                </Route>
              </Route>

              <Route element={<RoleRoute allowedRole="agent" />}>
                <Route element={<AppShell navItems={agentNavItems} />}>
                  <Route path="/agent/dashboard" element={<AgentDashboard />} />
                  <Route path="/agent/tickets" element={<AgentTicketList />} />
                  <Route path="/agent/ticket/:id" element={<AgentTicket />} />
                  <Route path="/agent/tickets/available" element={<AvailableTickets />} />
                  <Route path="/agent/profile" element={<Profile />} />
                  <Route path="/agent/faqs" element={<Faqs />} />
                  {/* Riutilizziamo il componente di admin AdminFaqs */}
                  <Route element={<LevelRoute requiredLevel={2} />}>
                    <Route path="/agent/tickets/escalated" element={<EscalatedTickets />} />
                    <Route path="/agent/faqs/manage" element={<AdminFaqs />} />
                  </Route>
                </Route>
              </Route>

              <Route element={<RoleRoute allowedRole="admin" />}>
                <Route element={<AppShell navItems={adminNavItems} />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/tickets" element={<AdminTicketList />} /> 
                  <Route path="/admin/ticket/:id" element={<AdminTicket />} />
                  <Route path="/admin/tickets/escalated" element={<EscalatedTickets />} />
                  <Route path="/admin/profile" element={<Profile />} />
                  <Route path="/admin/categories" element={<AdminCategory />} />
                  <Route path="/admin/invitations" element={<Invitations />} />
                  <Route path="/admin/users/agents" element={<AdminAgents />} />
                  <Route path="/admin/users/end-users" element={<AdminEndUsers />} />
                  <Route path="/admin/users/:userId" element={<AdminUserDetail />} />
                  <Route path="/admin/faqs" element={<AdminFaqs />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
    
  )
}

export default App