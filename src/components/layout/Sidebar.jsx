import {
  LayoutDashboard,
  ClipboardPlus,
  History,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  X,
} from 'lucide-react'

import BrandLogo from '@/components/common/BrandLogo'

import { NavLink, useLocation } from 'react-router-dom'

const menuItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Pemantauan',
    path: '/monitoring/new',
    icon: ClipboardPlus,
  },
  {
    label: 'Riwayat Pemantauan',
    path: '/monitoring/history',
    icon: History,
  },
  {
    label: 'Tren Likuiditas',
    path: '/trends',
    icon: ChartNoAxesCombined,
  },
  {
    label: 'Pengaturan',
    path: '/settings',
    icon: Settings,
  },
]

export default function Sidebar({
  isOpen,
  onClose,
  onLogout,
  email,
}) {
  const { pathname } = useLocation()

  function isMenuActive(path) {
    if (path === '/monitoring/new') {
      return [
        '/monitoring/new',
        '/monitoring/result',
      ].includes(pathname)
    }

    if (path === '/monitoring/history') {
      return (
        pathname.startsWith('/monitoring/') &&
        ![
          '/monitoring/new',
          '/monitoring/result',
        ].includes(pathname)
      )
    }

    return pathname === path
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Tutup navigasi"
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-dvh w-64 flex-col
          border-r border-border bg-white
          transition-transform duration-200
          lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Brand */}
        <div className="flex h-24 items-center gap-3 px-5">
          <div className="flex size-11 shrink-0 items-center justify-center">
            <BrandLogo className="size-10" />
            </div>

          <div className="min-w-0">
            <h1 className="text-sm font-bold text-primary">
              EWS Likuiditas BMT
            </h1>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Early Warning System
            </p>
          </div>

          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={onClose}
            className="ml-auto rounded-md p-1 text-slate-500 lg:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-wider text-slate-400">
            MENU UTAMA
          </p>

          <div className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon
              const active = isMenuActive(item.path)

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3
                    rounded-lg px-3 py-3
                    text-sm font-medium
                    transition-colors
                    ${
                      active
                        ? 'bg-green-50 text-primary'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }
                  `}
                >
                  <Icon className="size-[19px] shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </nav>

        {/* User account */}
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3 px-1 py-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-100 font-semibold text-green-800">
              {email?.[0]?.toUpperCase() || 'A'}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                Pengguna BMT
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {email || 'Pengguna BMT'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="size-[18px]" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  )
}
