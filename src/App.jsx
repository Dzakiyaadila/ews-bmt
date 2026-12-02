
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import {
  LoaderCircle,
} from 'lucide-react'

import {
  toast,
} from 'sonner'

import AppLayout from '@/components/layout/AppLayout'

import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import SettingsPage from '@/pages/SettingsPage'
import MonitoringInputPage from '@/pages/MonitoringInputPage'
import MonitoringResultPage from '@/pages/MonitoringResultPage'
import MonitoringHistoryPage from '@/pages/MonitoringHistoryPage'
import MonitoringDetailPage from '@/pages/MonitoringDetailPage'
import TrendsPage from '@/pages/TrendsPage'

import {
  useAuth,
} from '@/hooks/useAuth'

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-50">

      <div className="flex size-16 items-center justify-center rounded-2xl border border-green-100 bg-green-50">

        <LoaderCircle className="size-8 animate-spin text-primary" />

      </div>

      <p className="text-base font-semibold text-slate-900">
        EWS Likuiditas BMT
      </p>

      <p className="text-sm text-slate-500">
        Memeriksa sesi pengguna...
      </p>

    </div>
  )
}

export default function App() {
  const {
    user,
    loading,
    isAuthenticated,
    logout,
  } = useAuth()

  async function handleLogout() {
    try {
      await logout()

      toast.success(
        'Anda berhasil keluar.'
      )
    } catch {
      toast.error(
        'Gagal keluar. Silakan coba kembali.'
      )
    }
  }

  if (loading) {
    return <AuthLoadingScreen />
  }

  return (
    <HashRouter>

      <Routes>

        <Route
          path="/"
          element={
            <Navigate
              to={
                isAuthenticated
                  ? '/dashboard'
                  : '/login'
              }
              replace
            />
          }
        />

        <Route
          path="/login"
          element={
            isAuthenticated
              ? (
                <Navigate
                  to="/dashboard"
                  replace
                />
              )
              : <LoginPage />
          }
        />

        <Route
          element={
            isAuthenticated
              ? (
                <AppLayout
                  email={user?.email}
                  onLogout={handleLogout}
                />
              )
              : (
                <Navigate
                  to="/login"
                  replace
                />
              )
          }
        >

          <Route
            path="/dashboard"
            element={<DashboardPage />}
          />

          <Route
            path="/monitoring/new"
            element={<MonitoringInputPage />}
          />

          <Route
            path="/monitoring/result"
            element={<MonitoringResultPage />}
          />

          <Route
            path="/monitoring/history"
            element={<MonitoringHistoryPage />}
          />

          <Route
            path="/monitoring/:id"
            element={<MonitoringDetailPage />}
          />

          <Route
            path="/trends"
            element={<TrendsPage />}
          />

          <Route
            path="/settings"
            element={<SettingsPage />}
          />

        </Route>

        <Route
          path="*"
          element={
            <Navigate
              to={
                isAuthenticated
                  ? '/dashboard'
                  : '/login'
              }
              replace
            />
          }
        />

      </Routes>

    </HashRouter>
  )
}
