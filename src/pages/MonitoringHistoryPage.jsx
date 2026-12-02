
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Search,
  Filter,
  RotateCcw,
  Eye,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Plus,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import StatusBadge from '@/components/common/StatusBadge'

import {
  getMonitoringRecords,
} from '@/data/mockMonitoring'

import {
  filterMonitoringRecords,
  paginateRecords,
} from '@/utils/monitoringFilters'

import {
  formatCurrency,
  formatPercentage,
  formatDate,
} from '@/utils/formatters'

const INITIAL_FILTERS = {
  search: '',
  startDate: '',
  endDate: '',
  status: 'all',
}

const PAGE_SIZE = 5

function EmptyHistory({ hasRecords, onReset }) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center p-8 text-center">

      <div className="flex size-14 items-center justify-center rounded-xl bg-green-50">
        <ClipboardList className="size-7 text-primary" />
      </div>

      <h3 className="mt-4 text-base font-semibold">
        {hasRecords
          ? 'Tidak ada data yang cocok'
          : 'Belum ada pemantauan'}
      </h3>

      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        {hasRecords
          ? 'Coba ubah pencarian atau reset filter.'
          : 'Tambahkan pemantauan pertama untuk mulai melihat riwayat.'}
      </p>

      <div className="mt-5">

        {hasRecords ? (
          <Button
            variant="outline"
            onClick={onReset}
          >
            <RotateCcw className="size-4" />
            Reset Filter
          </Button>
        ) : (
          <Link
            to="/monitoring/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800"
          >
            <Plus className="size-4" />
            Input Pemantauan
          </Link>
        )}

      </div>

    </div>
  )
}

export default function MonitoringHistoryPage() {
  const [records] = useState(
    getMonitoringRecords
  )

  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
  })

  const [page, setPage] = useState(1)

  const invalidDateRange =
    Boolean(filters.startDate) &&
    Boolean(filters.endDate) &&
    filters.startDate > filters.endDate

  const filteredRecords = invalidDateRange
    ? []
    : filterMonitoringRecords(
        records,
        filters
      )

  const pagination = paginateRecords(
    filteredRecords,
    page,
    PAGE_SIZE
  )

  const hasFilters = Object.keys(
    INITIAL_FILTERS
  ).some(
    (key) =>
      filters[key] !== INITIAL_FILTERS[key]
  )

  function handleFilterChange(name, value) {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }))

    setPage(1)
  }

  function handleReset() {
    setFilters({ ...INITIAL_FILTERS })
    setPage(1)
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-[28px]">
            Riwayat Pemantauan
          </h1>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Lihat dan telusuri seluruh catatan
            pemantauan likuiditas BMT.
          </p>
        </div>

        <Link
          to="/monitoring/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
        >
          <Plus className="size-4" />
          Input Pemantauan
        </Link>

      </div>

      {/* Filter section */}
      <section className="rounded-xl border border-border bg-white p-5 md:p-6">

        <div className="flex items-center gap-2">

          <Filter className="size-4 text-primary" />

          <h2 className="text-base font-semibold">
            Filter Pemantauan
          </h2>

        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">

          {/* Search */}
          <div className="space-y-2">

            <Label htmlFor="search">
              Pencarian
            </Label>

            <div className="relative">

              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

              <Input
                id="search"
                placeholder="Cari tanggal atau ID..."
                value={filters.search}
                onChange={(event) =>
                  handleFilterChange(
                    'search',
                    event.target.value
                  )
                }
                className="h-10 pl-9"
              />

            </div>

          </div>

          {/* Start date */}
          <div className="space-y-2">

            <Label htmlFor="start-date">
              Tanggal Mulai
            </Label>

            <Input
              id="start-date"
              type="date"
              value={filters.startDate}
              onChange={(event) =>
                handleFilterChange(
                  'startDate',
                  event.target.value
                )
              }
              aria-invalid={invalidDateRange}
              className="h-10"
            />

          </div>

          {/* End date */}
          <div className="space-y-2">

            <Label htmlFor="end-date">
              Tanggal Akhir
            </Label>

            <Input
              id="end-date"
              type="date"
              value={filters.endDate}
              onChange={(event) =>
                handleFilterChange(
                  'endDate',
                  event.target.value
                )
              }
              aria-invalid={invalidDateRange}
              className="h-10"
            />

          </div>

          {/* Status */}
          <div className="space-y-2">

            <Label htmlFor="status">
              Status Likuiditas
            </Label>

            <select
              id="status"
              value={filters.status}
              onChange={(event) =>
                handleFilterChange(
                  'status',
                  event.target.value
                )
              }
              className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-green-100"
            >
              <option value="all">
                Semua status
              </option>
              <option value="normal">
                Normal
              </option>
              <option value="waspada">
                Waspada
              </option>
              <option value="bahaya">
                Bahaya
              </option>
              <option value="belum-dinilai">
                Belum dinilai
              </option>
            </select>

          </div>

        </div>

        {invalidDateRange && (
          <p role="alert" className="mt-3 text-xs text-red-600">
            Tanggal mulai tidak boleh melebihi
            tanggal akhir.
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">

          <p className="text-xs text-muted-foreground">
            Filter diterapkan secara otomatis.
          </p>

          <Button
            type="button"
            variant="outline"
            disabled={!hasFilters}
            onClick={handleReset}
          >
            <RotateCcw className="size-4" />
            Reset Filter
          </Button>

        </div>

      </section>

      {/* History table */}
      <section className="overflow-hidden rounded-xl border border-border bg-white">

        <div className="flex flex-wrap items-center justify-between gap-3 p-5">

          <div>
            <h2 className="text-base font-semibold">
              Daftar Pemantauan
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {pagination.totalRecords} data ditemukan
              dari {records.length} pemantauan.
            </p>
          </div>

        </div>

        {invalidDateRange ? (
          <div className="border-t border-border p-8 text-center text-sm text-red-600">
            Perbaiki rentang tanggal untuk
            menampilkan hasil.
          </div>
        ) : pagination.items.length === 0 ? (
          <EmptyHistory
            hasRecords={records.length > 0}
            onReset={handleReset}
          />
        ) : (
          <>
            <div className="overflow-x-auto">

              <table className="w-full min-w-[900px] text-left text-sm">

                <thead className="border-y border-border bg-slate-50 text-xs text-slate-500">

                  <tr>
                    <th className="px-5 py-3 font-medium">
                      Tanggal
                    </th>

                    <th className="px-4 py-3 text-right font-medium">
                      Kas Tersedia
                    </th>

                    <th className="px-4 py-3 text-right font-medium">
                      Total Kewajiban
                    </th>

                    <th className="px-4 py-3 text-right font-medium">
                      Saldo Prediksi
                    </th>

                    <th className="px-4 py-3 text-right font-medium">
                      Rasio
                    </th>

                    <th className="px-4 py-3 font-medium">
                      Status
                    </th>

                    <th className="px-5 py-3 text-center font-medium">
                      Aksi
                    </th>
                  </tr>

                </thead>

                <tbody className="divide-y divide-border">

                  {pagination.items.map((record) => (
                    <tr
                      key={record.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >

                      <td className="whitespace-nowrap px-5 py-4">

                        <p className="font-medium text-slate-800">
                          {formatDate(record.date)}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {record.id.slice(0, 12)}
                        </p>

                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                        {formatCurrency(record.cash)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                        {formatCurrency(
                          record.totalLiabilities
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right font-medium tabular-nums">
                        {formatCurrency(
                          record.predictedBalance
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
                        {formatPercentage(
                          record.liquidityRatio
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">

                        <StatusBadge
                          status={record.status}
                        />

                        <p className="mt-1.5 text-[11px] text-slate-400">
                          {record.parameters?.method === 'nominal'
                            ? 'Metode nominal'
                            : 'Metode rasio'}
                        </p>

                      </td>

                      <td className="px-5 py-4 text-center">

                        <Link
                          to={`/monitoring/${record.id}`}
                          aria-label={`Lihat detail ${formatDate(record.date)}`}
                          title="Lihat detail"
                          className="inline-flex rounded-lg border border-border p-2 text-slate-500 hover:border-green-200 hover:bg-green-50 hover:text-primary"
                        >
                          <Eye className="size-4" />
                        </Link>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border p-5">

              <p className="text-xs text-muted-foreground">
                Menampilkan {pagination.startItem}
                {'–'}
                {pagination.endItem}
                {' dari '}
                {pagination.totalRecords} data
              </p>

              <div className="flex items-center gap-2">

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Halaman sebelumnya"
                  disabled={
                    pagination.currentPage === 1
                  }
                  onClick={() =>
                    setPage(
                      pagination.currentPage - 1
                    )
                  }
                >
                  <ChevronLeft className="size-4" />
                </Button>

                <span className="rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                  {pagination.currentPage}
                  {' / '}
                  {pagination.totalPages}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Halaman berikutnya"
                  disabled={
                    pagination.currentPage ===
                    pagination.totalPages
                  }
                  onClick={() =>
                    setPage(
                      pagination.currentPage + 1
                    )
                  }
                >
                  <ChevronRight className="size-4" />
                </Button>

              </div>

            </div>
          </>
        )}

      </section>

    </div>
  )
}
