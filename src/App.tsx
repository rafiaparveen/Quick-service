import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import BottomNav from './components/BottomNav'
import Sparkles from './components/Sparkles'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Account from './pages/Account'
import ProviderDetails from './pages/ProviderDetails'
import CustomerDashboard from './pages/CustomerDashboard'
import ProviderDashboard from './pages/ProviderDashboard'

function LoginGate() {
  const { user, loading } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  if (loading) return null
  // already signed in (or just signed in): go back where the user came from, else to their home
  if (user) return <Navigate to={from && !from.startsWith('/login') ? from : user.role === 'provider' ? '/provider' : '/'} replace />
  return <Login />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Sparkles />
        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar />
          {/* bottom padding on phones so content clears the tab bar */}
          <main className="flex-1 pb-24 md:pb-0">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<LoginGate />} />
              <Route path="/account" element={<Account />} />
              <Route path="/provider/:id" element={<ProviderDetails />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute role="customer">
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/provider"
                element={
                  <ProtectedRoute role="provider">
                    <ProviderDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="hidden md:block py-8 text-center text-xs text-slate-400">QuickServe · Hackathon Task C</footer>
          <BottomNav />
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
