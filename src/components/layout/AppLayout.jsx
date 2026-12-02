import OrganizationDataProvider from '@/contexts/OrganizationDataProvider'
import { useAuth } from '@/hooks/useAuth'

import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { LogOut } from 'lucide-react'

import Sidebar from './Sidebar'
import Header from './Header'

export default function AppLayout({ email, onLogout }) {
  const { user, organizationId } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const logoutDialogRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  function openLogoutDialog() {
    setSidebarOpen(false)
    logoutDialogRef.current?.showModal()
  }

  function closeLogoutDialog() {
    logoutDialogRef.current?.close()
  }

  function handleLogout() {
    closeLogoutDialog()
    onLogout()
  }

  return (
    <div className="min-h-screen bg-background">

      {/* Global sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={openLogoutDialog}
        email={email}
      />

      {/* Main layout */}
      <div className="min-w-0 lg:pl-64">

        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto min-w-0 max-w-[1600px] p-4 md:p-8">

          {/* Dynamic page content */}
          <OrganizationDataProvider key={`${user.uid}:${organizationId}`}><Outlet /></OrganizationDataProvider>

        </main>
      </div>

      {/* Logout confirmation */}
      <dialog
        ref={logoutDialogRef}
        aria-labelledby="logout-title"
        aria-describedby="logout-description"
        className="
          fixed inset-0 m-auto
          w-[calc(100%-2rem)] max-w-sm
          rounded-2xl border border-border
          bg-white p-6 text-foreground shadow-xl
          backdrop:bg-slate-950/40
        "
      >
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-green-50">
          <LogOut className="size-6 text-primary" />
        </div>

        <h2
          id="logout-title"
          className="text-lg font-semibold"
        >
          Keluar dari aplikasi?
        </h2>

        <p
          id="logout-description"
          className="mt-2 text-sm leading-relaxed text-muted-foreground"
        >
          Anda akan kembali ke halaman login.
          Data pemantauan yang telah disimpan
          tetap tersedia.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            autoFocus
            onClick={closeLogoutDialog}
            className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800"
          >
            Ya, Keluar
          </button>
        </div>
      </dialog>

    </div>
  )
}
