
import {
  Menu,
  ChevronRight,
} from 'lucide-react'

import { useLocation } from 'react-router-dom'
import { useEffect } from 'react'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/monitoring/new': 'Input Pemantauan',
  '/monitoring/result': 'Hasil Perhitungan',
  '/monitoring/history': 'Riwayat Pemantauan',
  '/trends': 'Tren Likuiditas',
  '/settings': 'Pengaturan Parameter',
}

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation()

  const pageTitle =
    pageTitles[pathname] ||
    (
      pathname.startsWith('/monitoring/')
        ? 'Detail Pemantauan'
        : 'EWS BMT'
    )

    useEffect(() => {
    document.title = `${pageTitle} | EWS Likuiditas BMT`
    }, [pageTitle])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-white px-4 md:px-8">

      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu navigasi"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        {/* Breadcrumb */}
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">
            Halaman
          </span>

          <ChevronRight className="hidden size-4 text-slate-400 sm:block" />

          <span className="truncate font-medium text-slate-900">
            {pageTitle}
          </span>
        </div>
      </div>

      {/* Application indicator */}
      <div className="flex shrink-0 items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5">
        <span className="size-2 rounded-full bg-primary" />
        <span className="text-xs font-medium text-green-700">
          EWS Likuiditas BMT
        </span>
      </div>

    </header>
  )
}