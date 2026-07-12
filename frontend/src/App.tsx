import { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import { useAuthStore, initAuth } from "./store/authStore"
import Layout from "./components/layout/Layout"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import Dashboard from "./pages/Dashboard"
import Fleet from "./pages/Fleet"
import Drivers from "./pages/Drivers"
import Trips from "./pages/Trips"
import Maintenance from "./pages/Maintenance"
import Expenses from "./pages/Expenses"
import Reports from "./pages/Reports"
import Settings from "./pages/Settings"
import LiveMap from "./pages/LiveMap"
import Documents from "./pages/Documents"
import { canAccess } from "./lib/permissions"

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore(s => s.user)
  const loading = useAuthStore(s => s.loading)
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
  if (!user) return <Navigate to="/login" />
  return <Layout>{children}</Layout>
}

function BareProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore(s => s.user)
  const loading = useAuthStore(s => s.loading)
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
  return user ? <>{children}</> : <Navigate to="/login" />
}

function ModuleRoute({ module, children }: { module: string; children: React.ReactNode }) {
  const user = useAuthStore(s => s.user)
  if (!user) return <Navigate to="/login" />
  return canAccess(user.role, module, "view") ? <>{children}</> : <Navigate to="/" replace />
}

export default function App() {
  const user = useAuthStore(s => s.user)
  const loading = useAuthStore(s => s.loading)

  useEffect(() => { initAuth() }, [])

  if (loading) return <div className="flex items-center justify-center h-screen bg-background"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/fleet" element={<ProtectedRoute><ModuleRoute module="fleet"><Fleet /></ModuleRoute></ProtectedRoute>} />
      <Route path="/drivers" element={<ProtectedRoute><ModuleRoute module="drivers"><Drivers /></ModuleRoute></ProtectedRoute>} />
      <Route path="/trips" element={<ProtectedRoute><ModuleRoute module="trips"><Trips /></ModuleRoute></ProtectedRoute>} />
      <Route path="/maintenance" element={<ProtectedRoute><ModuleRoute module="maintenance"><Maintenance /></ModuleRoute></ProtectedRoute>} />
      <Route path="/expenses" element={<ProtectedRoute><ModuleRoute module="expenses"><Expenses /></ModuleRoute></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><ModuleRoute module="reports"><Reports /></ModuleRoute></ProtectedRoute>} />
      <Route path="/documents" element={<ProtectedRoute><ModuleRoute module="documents"><Documents /></ModuleRoute></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><ModuleRoute module="settings"><Settings /></ModuleRoute></ProtectedRoute>} />
      <Route path="/map" element={<BareProtectedRoute><LiveMap /></BareProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
