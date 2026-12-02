import { useOrganizationData } from '@/hooks/useOrganizationData'

import { useRef, useState } from 'react'

import {
  Navigate,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  HelpCircle,
  ArrowLeft,
  Save,
  CalendarDays,
  Info,
} from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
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
      'Indikator memenuhi batas minimum Normal berdasarkan parameter pemantauan.',
  },
  waspada: {
    icon: AlertCircle,
    style:
      'border-amber-200 bg-amber-50 text-amber-800',
    description:
      'Indikator berada pada kategori Waspada dan memerlukan perhatian.',
  },
  bahaya: {
    icon: AlertTriangle,
    style:
      'border-red-200 bg-red-50 text-red-800',
    description:
      'Indikator berada di bawah batas minimum Waspada.',
  },
  'belum-dinilai': {
    icon: HelpCircle,
    style:
      'border-slate-200 bg-slate-50 text-slate-700',
    description:
      'Indikator belum dapat dinilai dengan metode yang dipilih.',
  },
}

function ResultRow({
  label,
  value,
  highlight = false,
}) {
  return (
    <div
      className={`
        flex flex-wrap items-center justify-between
        gap-2 py-3.5 text-sm
        ${highlight ? 'font-semibold' : ''}
      `}
    >
      <span className="text-slate-600">
        {label}
      </span>

      <span className="tabular-nums text-slate-900">
        {value}
      </span>
    </div>
  )
}

export default function MonitoringResultPage() {
  const { saveMonitoring, canCreateMonitoring } = useOrganizationData()
  const location = useLocation()
  const navigate = useNavigate()

  const [isSaving, setIsSaving] = useState(false)

  const savingRef = useRef(false)

  const preview = location.state?.preview

  // Mencegah akses hasil tanpa data preview
  if (!preview?.parameters) {
    return (
      <Navigate
        to="/monitoring/new"
        replace
      />
    )
  }

  const isRatio =
    preview.parameters.method === 'ratio'

  const formatIndicator = isRatio
    ? formatPercentage
    : formatCurrency

  const config =
    STATUS_CONFIG[preview.status] ||
    STATUS_CONFIG['belum-dinilai']

  const StatusIcon = config.icon

  function handleEdit() {
    navigate('/monitoring/new', {
      state: {
        draft: preview,
      },
      replace: true,
    })
  }

  async function handleSave() {
    if (!canCreateMonitoring) { toast.error('Anda tidak memiliki izin menyimpan pemantauan.'); return }
    if (savingRef.current) return

    savingRef.current = true
    setIsSaving(true)

    try {
      await saveMonitoring(preview)

      toast.success(
        'Pemantauan berhasil disimpan.',
        {
          description:
            'Dashboard telah diperbarui dengan data pemantauan.',
        }
      )

      navigate('/dashboard', {
        replace: true,
      })
    } catch (error) {
      toast.error('Gagal menyimpan pemantauan.', {
        description: error.message,
      })

      savingRef.current = false
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div>

        <Link
          to="/monitoring/new"
          state={{ draft: preview }}
          replace
          className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Kembali ke Input Pemantauan
        </Link>

        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-[28px]">
          Hasil Perhitungan
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Tinjau hasil analisis sebelum menyimpan
          data pemantauan.
        </p>

      </div>

      {/* Pending status */}
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5">

        <Info className="mt-0.5 size-4 shrink-0 text-amber-700" />

        <p className="text-xs leading-relaxed text-amber-800">
          Hasil ini masih berupa preview dan belum
          disimpan ke riwayat pemantauan.
        </p>

      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">

        {/* Main assessment result */}
        <section className="rounded-xl border border-border bg-white p-5 md:p-7">

          <div className="flex flex-wrap items-center justify-between gap-2">

            <h2 className="text-base font-semibold">
              Status Likuiditas
            </h2>

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-4" />
              {formatDate(preview.date)}
            </div>

          </div>

          <div
            className={`
              mt-5 rounded-xl border p-6 text-center
              ${config.style}
            `}
          >

            <StatusIcon className="mx-auto size-11" />

            <div className="mt-4 flex justify-center">
              <StatusBadge status={preview.status} />
            </div>

            <p className="mt-5 text-3xl font-bold tracking-tight tabular-nums">
              {formatIndicator(
                preview.assessmentValue
              )}
            </p>

            <p className="mt-1 text-sm font-medium">
              {isRatio
                ? 'Rasio Likuiditas'
                : 'Saldo Prediksi'}
            </p>

            <p className="mx-auto mt-4 max-w-sm text-xs leading-relaxed">
              {config.description}
            </p>

          </div>

          {/* Parameter snapshot */}
          <div className="mt-6">

            <h3 className="text-sm font-semibold">
              Parameter yang Digunakan
            </h3>

            <div className="mt-3 divide-y divide-border">

              <ResultRow
                label="Metode"
                value={
                  isRatio
                    ? 'Rasio Likuiditas'
                    : 'Nominal Saldo'
                }
              />

              <ResultRow
                label="Batas Normal"
                value={
                  '≥ ' +
                  formatIndicator(
                    preview.parameters.normalMin
                  )
                }
              />

              <ResultRow
                label="Batas Waspada"
                value={
                  '≥ ' +
                  formatIndicator(
                    preview.parameters.warningMin
                  )
                }
              />

            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Parameter ini akan disimpan bersama
              hasil pemantauan sebagai catatan historis.
            </p>

          </div>

        </section>

        {/* Financial calculation summary */}
        <section className="rounded-xl border border-border bg-white p-5 md:p-7">

          <h2 className="text-base font-semibold">
            Ringkasan Perhitungan
          </h2>

          <div className="mt-4 divide-y divide-border">

            <ResultRow
              label="Kas Tersedia"
              value={formatCurrency(preview.cash)}
            />

            <ResultRow
              label="Angsuran Masuk"
              value={formatCurrency(
                preview.incomingInstallments
              )}
            />

            <ResultRow
              label="Total Dana Tersedia"
              value={formatCurrency(
                preview.totalAvailableFunds
              )}
              highlight
            />

            <ResultRow
              label="Penarikan Simpanan"
              value={formatCurrency(
                preview.savingsWithdrawal
              )}
            />

            <ResultRow
              label="Pengeluaran Operasional"
              value={formatCurrency(
                preview.operationalExpenses
              )}
            />

            <ResultRow
              label="Kewajiban Lainnya"
              value={formatCurrency(
                preview.otherLiabilities
              )}
            />

            <ResultRow
              label="Total Kewajiban"
              value={formatCurrency(
                preview.totalLiabilities
              )}
              highlight
            />

          </div>

          {/* Predicted balance */}
          <div className="mt-5 rounded-lg border border-green-100 bg-green-50/70 p-4">

            <p className="text-sm text-slate-600">
              Saldo Prediksi
            </p>

            <p
              className={`
                mt-2 text-2xl font-semibold
                tracking-tight tabular-nums
                ${
                  preview.predictedBalance < 0
                    ? 'text-red-700'
                    : 'text-green-800'
                }
              `}
            >
              {formatCurrency(
                preview.predictedBalance
              )}
            </p>

          </div>

          <ResultRow
            label="Rasio Likuiditas"
            value={formatPercentage(
              preview.liquidityRatio
            )}
            highlight
          />

          <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
            {preview.liquidityRatio === null
              ? 'Rasio tidak tersedia karena total kewajiban bernilai nol.'
              : 'Rasio = Kas tersedia ÷ Total kewajiban × 100%.'}
          </div>

        </section>

      </div>

      {/* Actions */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-white p-5">

        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          Pastikan data dan hasil perhitungan sudah
          sesuai sebelum menyimpan pemantauan.
        </p>

        <div className="flex flex-wrap gap-3">

          <Button
            type="button"
            variant="outline"
            onClick={handleEdit}
            disabled={isSaving}
          >
            <ArrowLeft className="size-4" />
            Ubah Data
          </Button>

          <Button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="gap-2"
          >
            <Save className="size-4" />

            {isSaving
              ? 'Menyimpan...'
              : 'Simpan Pemantauan'}
          </Button>

        </div>

      </section>

    </div>
  )
}
