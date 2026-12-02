import DashboardPage from '@/pages/DashboardPage'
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
import SettingsPage from '@/pages/SettingsPage'
import MonitoringInputPage from '@/pages/MonitoringInputPage'
import MonitoringResultPage from '@/pages/MonitoringResultPage'
import MonitoringHistoryPage from '@/pages/MonitoringHistoryPage'
import MonitoringDetailPage from '@/pages/MonitoringDetailPage'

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
            element={<DashboardPage />}
          />

          {/* Input monitoring */}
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
            element={<SettingsPage />}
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
