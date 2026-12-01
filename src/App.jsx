
import { useState } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import AppLayout from '@/components/layout/AppLayout'
import LoginPage from '@/pages/LoginPage'
import PlaceholderPage from '@/pages/PlaceholderPage'

const SESSION_KEY = 'ews_bmt_demo_session'

function getSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) || ''
  } catch {
    return ''
  }
}

export default function App() {
  const [email, setEmail] = useState(getSession)

  const isAuthenticated = Boolean(email)

  function handleLogin(userEmail) {
    sessionStorage.setItem(SESSION_KEY, userEmail)
    setEmail(userEmail)
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY)
    setEmail('')
  }

  return (
    <BrowserRouter>
      <Routes>

        {/* Default route */}
        <Route
          path="/"
          element={
            <Navigate
              to={isAuthenticated ? '/dashboard' : '/login'}
              replace
            />
          }
        />

        {/* Public route */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage onLogin={handleLogin} />
            )
          }
        />

        {/* Protected application layout */}
        <Route
          element={
            isAuthenticated ? (
              <AppLayout
                email={email}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={
              <PlaceholderPage
                title="Dashboard"
                description="Ringkasan kondisi likuiditas BMT Anda."
              />
            }
          />

          {/* Input monitoring */}
          <Route
            path="/monitoring/new"
            element={
              <PlaceholderPage
                title="Input Pemantauan"
                description="Masukkan data keuangan untuk mengetahui kondisi likuiditas BMT."
              />
            }
          />

          {/* Calculation result */}
          <Route
            path="/monitoring/result"
            element={
              <PlaceholderPage
                title="Hasil Perhitungan"
                description="Lihat hasil analisis dan status likuiditas."
              />
            }
          />

          {/* Monitoring history */}
          <Route
            path="/monitoring/history"
            element={
              <PlaceholderPage
                title="Riwayat Pemantauan"
                description="Lihat seluruh catatan pemantauan likuiditas."
              />
            }
          />

          {/* Monitoring detail */}
          <Route
            path="/monitoring/:id"
            element={
              <PlaceholderPage
                title="Detail Pemantauan"
                description="Rincian data dan hasil perhitungan likuiditas."
              />
            }
          />

          {/* Liquidity trends */}
          <Route
            path="/trends"
            element={
              <PlaceholderPage
                title="Tren Likuiditas"
                description="Pantau perubahan kondisi likuiditas dari waktu ke waktu."
              />
            }
          />

          {/* Parameter settings */}
          <Route
            path="/settings"
            element={
              <PlaceholderPage
                title="Pengaturan Parameter"
                description="Kelola batas klasifikasi status likuiditas BMT."
              />
            }
          />

        </Route>

        {/* Unknown route */}
        <Route
          path="*"
          element={
            <Navigate
              to={isAuthenticated ? '/dashboard' : '/login'}
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
  )
}
