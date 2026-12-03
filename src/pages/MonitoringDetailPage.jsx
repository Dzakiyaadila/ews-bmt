import { useOrganizationData } from '@/hooks/useOrganizationData'

import { Link, useParams } from 'react-router-dom'

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  HelpCircle,
  ClipboardList,
  Wallet,
  Settings2,
  Clock,
  Info,
} from 'lucide-react'

import StatusBadge from '@/components/common/StatusBadge'



import {
  formatCurrency,
  formatPercentage,
  formatDate,
} from '@/utils/formatters'

const STATUS_CONFIG = {
  normal: {
    icon: CheckCircle2,
    style:
      'border-green-200 bg-green-50 text-green-800',
    description:
      'Indikator memenuhi batas minimum Normal berdasarkan parameter historis.',
  },
  waspada: {
    icon: AlertCircle,
    style:
      'border-amber-200 bg-amber-50 text-amber-800',
    description:
      'Indikator berada pada kategori Waspada berdasarkan parameter historis.',
  },
  bahaya: {
    icon: AlertTriangle,
    style:
      'border-red-200 bg-red-50 text-red-800',
    description:
      'Indikator berada di bawah batas minimum Waspada berdasarkan parameter historis.',
  },
  'belum-dinilai': {
    icon: HelpCircle,
    style:
      'border-slate-200 bg-slate-50 text-slate-700',
    description:
      'Indikator belum dapat dinilai.',
  },
}

function DetailRow({
  label,
  value,
  highlight = false,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm">

      <span className="text-slate-600">
        {label}
      </span>

      <span
        className={`
          break-all tabular-nums text-slate-900
          ${
            highlight
              ? 'font-semibold'
              : 'font-medium'
          }
        `}
      >
        {value}
      </span>

    </div>
  )
}

function BackLink() {
  return (
    <Link
      to="/monitoring/history"
      className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-primary"
    >
      <ArrowLeft className="size-4" />
      Kembali ke Riwayat
    </Link>
  )
}

function NotFoundMonitoring() {
  return (
    <div className="space-y-5">

      <BackLink />

      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-white p-8 text-center">

        <div className="flex size-14 items-center justify-center rounded-xl bg-slate-100">

          <ClipboardList className="size-7 text-slate-500" />

        </div>

        <h1 className="mt-5 text-lg font-semibold">
          Pemantauan tidak ditemukan
        </h1>

        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Data pemantauan dengan ID tersebut
          tidak tersedia pada penyimpanan aplikasi.
        </p>

        <Link
          to="/monitoring/history"
          className="mt-6 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white"
        >
          Lihat Riwayat
        </Link>

      </div>

    </div>
  )
}

export default function MonitoringDetailPage() {
  const { id } = useParams()

  const { records } = useOrganizationData()
  const record = records.find(item => item.id === id)

  if (!record) {
    return <NotFoundMonitoring />
  }

  const parameters = record.parameters

  const isNominal =
    parameters?.method === 'nominal'

  const formatIndicator = isNominal
    ? formatCurrency
    : formatPercentage

  const assessmentValue = isNominal
    ? record.predictedBalance
    : record.liquidityRatio

  const config =
    STATUS_CONFIG[record.status] ||
    STATUS_CONFIG['belum-dinilai']

  const StatusIcon = config.icon

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div>

        <BackLink />

        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 md:text-[28px]">
          Detail Pemantauan
        </h1>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">

          <div className="flex items-center gap-2">
            <CalendarDays className="size-4" />
            {formatDate(record.date)}
          </div>

          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">
            Data historis
          </span>

        </div>

      </div>

      {/* Historical data notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-green-100 bg-green-50/70 p-3.5">

        <Info className="mt-0.5 size-4 shrink-0 text-primary" />

        <p className="text-xs leading-relaxed text-green-800">
          Halaman ini menampilkan hasil pemantauan
          yang telah disimpan. Perubahan parameter
          aktif tidak mengubah status historis.
        </p>

      </div>

      {/* Main status */}
      <section
        className={`
          rounded-xl border p-6 text-center md:p-8
          ${config.style}
        `}
      >

        <StatusIcon className="mx-auto size-11" />

        <div className="mt-3 flex justify-center">

          <StatusBadge status={record.status} />

        </div>

        <p className="mt-5 break-words text-3xl font-bold tracking-tight tabular-nums md:text-4xl">
          {formatIndicator(assessmentValue)}
        </p>

        <p className="mt-2 text-sm font-medium">
          {isNominal
            ? 'Saldo Prediksi'
            : 'Rasio Likuiditas'}
        </p>

        <p className="mx-auto mt-4 max-w-lg text-xs leading-relaxed">
          {config.description}
        </p>

      </section>

      <div className="grid items-start gap-5 xl:grid-cols-2">

        {/* Financial details */}
        <section className="min-w-0 rounded-xl border border-border bg-white p-5 md:p-6">

          <div className="flex items-center gap-2.5">
            <Wallet className="size-5 text-primary" />

            <h2 className="text-base font-semibold">
              Rincian Keuangan
            </h2>
          </div>

          <div className="mt-4 divide-y divide-border">

            <DetailRow
              label="Kas Tersedia"
              value={formatCurrency(record.cash)}
            />

            <DetailRow
              label="Angsuran Masuk"
              value={formatCurrency(
                record.incomingInstallments
              )}
            />

            <DetailRow
              label="Total Dana Tersedia"
              value={formatCurrency(
                record.totalAvailableFunds
              )}
              highlight
            />

            <DetailRow
              label="Penarikan Simpanan"
              value={formatCurrency(
                record.savingsWithdrawal
              )}
            />

            <DetailRow
              label="Pengeluaran Operasional"
              value={formatCurrency(
                record.operationalExpenses
              )}
            />

            <DetailRow
              label="Kewajiban Lainnya"
              value={formatCurrency(
                record.otherLiabilities
              )}
            />

            <DetailRow
              label="Total Kewajiban"
              value={formatCurrency(
                record.totalLiabilities
              )}
              highlight
            />

          </div>

          {/* Predicted balance */}
          <div className="mt-5 rounded-lg border border-border bg-slate-50 p-4">

            <p className="text-sm text-slate-600">
              Saldo Prediksi
            </p>

            <p
              className={`
                mt-2 break-words text-2xl
                font-semibold tabular-nums
                ${
                  record.predictedBalance < 0
                    ? 'text-red-700'
                    : 'text-green-700'
                }
              `}
            >
              {formatCurrency(
                record.predictedBalance
              )}
            </p>

          </div>

          <DetailRow
            label="Rasio Likuiditas"
            value={formatPercentage(
              record.liquidityRatio
            )}
            highlight
          />

        </section>

        {/* Right column */}
        <div className="min-w-0 space-y-5">

          {/* Historical parameters */}
          <section className="rounded-xl border border-border bg-white p-5 md:p-6">

            <div className="flex items-center gap-2.5">
              <Settings2 className="size-5 text-primary" />

              <h2 className="text-base font-semibold">
                Parameter Historis
              </h2>
            </div>

            {parameters ? (
              <>
                <div className="mt-5 rounded-lg bg-green-50 p-4">

                  <p className="text-xs text-green-700">
                    Metode Penilaian
                  </p>

                  <p className="mt-1 text-sm font-semibold text-green-800">
                    {isNominal
                      ? 'Nominal Saldo Prediksi'
                      : 'Rasio Likuiditas'}
                  </p>

                </div>

                <div className="mt-3 divide-y divide-border">

                  <div className="py-4">
                    <p className="text-sm font-semibold text-green-700">
                      Normal
                    </p>

                    <p className="mt-1 text-sm">
                      ≥ {formatIndicator(
                        parameters.normalMin
                      )}
                    </p>
                  </div>

                  <div className="py-4">
                    <p className="text-sm font-semibold text-amber-700">
                      Waspada
                    </p>

                    <p className="mt-1 text-sm leading-relaxed">
                      {formatIndicator(
                        parameters.warningMin
                      )}
                      {' hingga kurang dari '}
                      {formatIndicator(
                        parameters.normalMin
                      )}
                    </p>
                  </div>

                  <div className="py-4">
                    <p className="text-sm font-semibold text-red-700">
                      Bahaya
                    </p>

                    <p className="mt-1 text-sm">
                      Di bawah{' '}
                      {formatIndicator(
                        parameters.warningMin
                      )}
                    </p>
                  </div>

                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Parameter historis tidak tersedia.
              </p>
            )}

          </section>

          {/* Calculation formula */}
          <section className="rounded-xl border border-border bg-white p-5">

            <h2 className="text-sm font-semibold">
              Ringkasan Rumus
            </h2>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600">

              <div className="rounded-lg bg-slate-50 p-3">
                <p className="font-semibold">
                  Saldo Prediksi
                </p>
                <p className="mt-1">
                  Kas + Angsuran Masuk − Total Kewajiban
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                <p className="font-semibold">
                  Rasio Likuiditas
                </p>
                <p className="mt-1">
                  Kas Tersedia ÷ Total Kewajiban × 100%
                </p>
              </div>

              {record.liquidityRatio === null && (
                <p>
                  Rasio tidak dapat dihitung karena
                  total kewajiban bernilai nol.
                </p>
              )}

              <p>
                Rumus perhitungan perlu divalidasi oleh BMT sebelum
                digunakan untuk pengambilan keputusan operasional.
              </p>

            </div>

          </section>

          {/* Metadata */}
          <section className="rounded-xl border border-border bg-white p-5">

            <div className="flex items-center gap-2">
              <Clock className="size-4 text-slate-400" />

              <h2 className="text-sm font-semibold">
                Informasi Catatan
              </h2>
            </div>

            <div className="mt-4 space-y-4">

              <div>
                <p className="text-xs text-muted-foreground">
                  ID Pemantauan
                </p>
                <p className="mt-1 break-all font-mono text-xs">
                  {record.id}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Tanggal Pemantauan
                </p>
                <p className="mt-1 text-sm font-medium">
                  {formatDate(record.date)}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Waktu Penyimpanan
                </p>
                <p className="mt-1 text-sm font-medium">
                  {record.createdAt
                    ? new Intl.DateTimeFormat(
                        'id-ID',
                        {
                          dateStyle: 'long',
                          timeStyle: 'short',
                          timeZone: 'Asia/Jakarta',
                        }
                      ).format(
                        new Date(record.createdAt)
                      ) + ' WIB'
                    : 'Waktu penyimpanan tidak tersedia'}
                </p>
              </div>

            </div>

          </section>

        </div>

      </div>

      {/* Footer action */}
      <div className="flex justify-end rounded-xl border border-border bg-white p-5">

        <Link
          to="/monitoring/history"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
        >
          <ArrowLeft className="size-4" />
          Kembali ke Riwayat
        </Link>

      </div>

    </div>
  )
}
