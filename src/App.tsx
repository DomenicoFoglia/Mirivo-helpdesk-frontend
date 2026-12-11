import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ProtectedRoute from './components/ProtectedRoute'
import RoleRoute from './components/RoleRoute'
import AppShell from './components/layout/AppShell'
import { adminNavItems } from './navigation/adminNav'
import { agentNavItems } from './navigation/agentNav'
import { userNavItems } from './navigation/userNav'
import useAuthStore from './store/authStore'
import { getMeApi } from './api/user'
import UserTicket from './pages/user/UserTicket'
import AgentTicket from './pages/agent/AgentTicket'
import AdminTicket from './pages/admin/AdminTicket'
import { Toaster } from "react-hot-toast"
import EscalatedTickets from './pages/agent/EscalatedTickets'
import NotFound from './pages/NotFound'
import Profile from './pages/shared/Profile'
import AdminTicketList from './pages/admin/AdminTicketList'
import AgentTicketList from './pages/agent/AgentTicketList'
import AvailableTickets from './pages/agent/AvailableTickets'
import AdminCategory from './pages/admin/AdminCategory'
import Invitations from './pages/admin/Invitations'
import InviteRegister from './pages/auth/InviteRegister'
import AdminAgents from './pages/admin/AdminAgents';
import AdminEndUsers from './pages/admin/AdminEndUsers';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import ResetPassword from './pages/auth/ResetPassword'
import ForgotPassword from './pages/auth/ForgetPassword'
import AdminFaqs from './pages/admin/AdminFaqs'
import Faqs from './pages/shared/Faqs'
import UserTickets from './pages/user/UserTickets'
import api from './api/axios'
import LevelRoute from './components/LevelRoute'
import Spinner from './components/Spinner'

const UserDashboard = lazy(() => import('./pages/user/Dashboard'));
const AgentDashboard = lazy(() => import('./pages/agent/Dashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));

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
    </>
    
  )
}

export default App