import { useOrganizationData } from '@/hooks/useOrganizationData'

import { useState } from 'react'

import {
  Info,
  CircleHelp,
  Percent,
  Wallet,
  Save,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import {
  METHOD_DEFAULTS,
  validateParameters,
} from '@/utils/liquidity'



import {
  formatCurrency,
  formatDate,
} from '@/utils/formatters'

function formatThreshold(value, method) {
  if (value === '') return '—'

  const number = Number(value)

  if (!Number.isFinite(number)) {
    return '—'
  }

  if (method === 'nominal') {
    return formatCurrency(number)
  }

  return (
    number.toLocaleString('id-ID') + '%'
  )
}

function MethodOption({
  value,
  selected,
  title,
  icon: Icon,
  onChange,
}) {
  return (
    <label
      className={`
        flex cursor-pointer items-center gap-3
        rounded-lg border px-4 py-4
        transition-colors
        ${
          selected
            ? 'border-green-300 bg-green-50/70'
            : 'border-border hover:bg-slate-50'
        }
      `}
    >
      <input
        type="radio"
        name="assessment-method"
        value={value}
        checked={selected}
        onChange={() => onChange(value)}
        className="size-4 shrink-0 accent-green-700"
      />

      <Icon
        className={`
          size-5 shrink-0
          ${
            selected
              ? 'text-primary'
              : 'text-slate-400'
          }
        `}
      />

      <span
        className={`
          text-sm font-medium
          ${
            selected
              ? 'text-green-800'
              : 'text-slate-700'
          }
        `}
      >
        {title}
      </span>
    </label>
  )
}

function ThresholdRow({
  id,
  label,
  description,
  color,
  value,
  onChange,
  unit,
  error,
  automatic = false,
}) {
  return (
    <div className="grid gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_190px] sm:items-start">

      {/* Status label */}
      <div className="flex items-start gap-3">

        <span
          className={`mt-1.5 size-3 shrink-0 rounded-full ${color}`}
        />

        <div className="min-w-0">

          <label
            htmlFor={automatic ? undefined : id}
            className="text-sm font-semibold text-slate-900"
          >
            {label}
          </label>

          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>

        </div>

      </div>

      {/* Threshold input */}
      {automatic ? (
        <div className="flex min-h-10 items-center rounded-lg border border-dashed border-border bg-slate-50 px-3 text-xs text-slate-500">
          Ditentukan otomatis
        </div>
      ) : (
        <div className="space-y-2">

          <div className="relative">

            <Input
              id={id}
              type="number"
              step="any"
              value={value}
              onChange={(event) =>
                onChange(event.target.value)
              }
              aria-invalid={Boolean(error)}
              aria-describedby={
                error ? `${id}-error` : undefined
              }
              className={`
                h-10 pr-10 tabular-nums
                ${
                  error
                    ? 'border-red-400 focus-visible:ring-red-200'
                    : ''
                }
              `}
            />

            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500">
              {unit}
            </span>

          </div>

          {error && (
            <p
              id={`${id}-error`}
              className="text-xs leading-relaxed text-red-600"
            >
              {error}
            </p>
          )}

        </div>
      )}

    </div>
  )
}

function ClassificationPreview({
  parameters,
  isValid,
}) {
  if (!isValid) {
    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">

        <AlertCircle className="mt-0.5 size-4 shrink-0" />

        <p>
          Perbaiki nilai parameter untuk menampilkan
          preview klasifikasi.
        </p>

      </div>
    )
  }

  const normal = formatThreshold(
    parameters.normalMin,
    parameters.method
  )

  const warning = formatThreshold(
    parameters.warningMin,
    parameters.method
  )

  const items = [
    {
      label: 'Bahaya',
      range: `Di bawah ${warning}`,
      color: 'bg-red-500',
      background: 'bg-red-50',
      text: 'text-red-700',
    },
    {
      label: 'Waspada',
      range: `${warning} hingga kurang dari ${normal}`,
      color: 'bg-amber-400',
      background: 'bg-amber-50',
      text: 'text-amber-800',
    },
    {
      label: 'Normal',
      range: `${normal} atau lebih`,
      color: 'bg-green-600',
      background: 'bg-green-50',
      text: 'text-green-800',
    },
  ]

  return (
    <div className="rounded-xl border border-border bg-slate-50/50 p-4">

      <h3 className="text-sm font-semibold text-slate-800">
        Preview Klasifikasi
      </h3>

      <p className="mt-1 text-xs text-muted-foreground">
        Gambaran kategori berdasarkan parameter yang
        sedang dimasukkan.
      </p>

      <div className="mt-4 grid grid-cols-3 gap-1.5">

        {items.map((item) => (
          <div
            key={item.label}
            className={`h-2.5 rounded-sm ${item.color}`}
          />
        ))}

      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">

        {items.map((item) => (
          <div
            key={item.label}
            className={`rounded-lg p-3 ${item.background}`}
          >
            <p
              className={`text-xs font-semibold ${item.text}`}
            >
              {item.label}
            </p>

            <p className={`mt-1 break-words text-[11px] leading-relaxed ${item.text}`}>
              {item.range}
            </p>
          </div>
        ))}

      </div>

      <p className="mt-3 text-[11px] text-slate-400">
        Ilustrasi urutan kategori, bukan skala
        proporsional.
      </p>

    </div>
  )
}

export default function SettingsPage() {
  const { parameters: savedParameters, saveParameters, canEditParameters } = useOrganizationData()
  const [isSaving, setIsSaving] = useState(false)

  const [draft, setDraft] = useState(
    () => ({ ...savedParameters })
  )

  const validation = validateParameters(draft)

  const isRatio = draft.method === 'ratio'

  const unit = isRatio ? '%' : 'Rp'

  const normal = formatThreshold(
    draft.normalMin,
    draft.method
  )

  const warning = formatThreshold(
    draft.warningMin,
    draft.method
  )

  const hasChanges =
    draft.method !== savedParameters.method ||
    String(draft.normalMin) !==
      String(savedParameters.normalMin) ||
    String(draft.warningMin) !==
      String(savedParameters.warningMin)

  function handleMethodChange(method) {
    if (method === draft.method) return

    const thresholds =
      method === savedParameters.method
        ? {
            normalMin: savedParameters.normalMin,
            warningMin: savedParameters.warningMin,
          }
        : METHOD_DEFAULTS[method]

    setDraft((previous) => ({
      ...previous,
      method,
      ...thresholds,
    }))
  }

  function handleFieldChange(field, value) {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  function handleCancel() {
    setDraft({ ...savedParameters })

    toast.info('Perubahan dibatalkan.')
  }

  async function handleSave(event) {
    event.preventDefault()

    if (!canEditParameters || isSaving || !validation.isValid || !hasChanges) {
      return
    }

    setIsSaving(true)
    try {
      const result = await saveParameters(draft)
      setDraft({ ...result })

      toast.success(
        'Parameter berhasil disimpan.',
        {
          description:
            'Parameter baru berlaku untuk pemantauan berikutnya.',
        }
      )
    } catch {
      toast.error(
        'Parameter gagal disimpan.',
        {
          description:
            'Silakan periksa konfigurasi dan coba kembali.',
        }
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-[28px]">
          Pengaturan Parameter
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Atur batas status likuiditas yang digunakan
          dalam pemantauan.
        </p>
      </div>

      {/* Parameter notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-green-100 bg-green-50/70 px-4 py-3">

        <Info className="mt-0.5 size-4 shrink-0 text-primary" />

        <p className="text-xs leading-relaxed text-green-800">
          Batas status dapat disesuaikan dengan kebijakan BMT.
          Pastikan parameter telah disetujui sebelum digunakan
          untuk pemantauan operasional.
        </p>

      </div>

      {/* Settings form */}
      <form
        onSubmit={handleSave}
        noValidate
        className="rounded-xl border border-border bg-white"
      >

        <div className="space-y-7 p-5 md:p-7">

          {/* Assessment method */}
          <fieldset>

            <legend className="text-base font-semibold text-slate-900">
              Metode Penilaian
            </legend>

            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Pilih indikator yang digunakan untuk
              menentukan status likuiditas.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">

              <MethodOption
                value="ratio"
                selected={isRatio}
                title="Rasio Likuiditas (Persentase)"
                icon={Percent}
                onChange={handleMethodChange}
              />

              <MethodOption
                value="nominal"
                selected={!isRatio}
                title="Nominal (Rupiah)"
                icon={Wallet}
                onChange={handleMethodChange}
              />

            </div>

            {/* Method description */}
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3">

              <CircleHelp className="mt-0.5 size-4 shrink-0 text-slate-400" />

              <div className="space-y-1 text-xs leading-relaxed text-slate-600">

                {isRatio ? (
                  <>
                    <p>
                      Membandingkan kas tersedia
                      dengan total kewajiban
                      yang dipantau.
                    </p>

                    <p className="font-medium">
                      Rasio = Kas tersedia ÷ Total
                      kewajiban × 100%
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      Menilai jumlah saldo yang
                      diperkirakan tersisa pada
                      akhir periode pemantauan.
                    </p>

                    <p className="font-medium">
                      Saldo prediksi = Kas +
                      Penerimaan − Total kewajiban
                    </p>
                  </>
                )}

              </div>

            </div>

          </fieldset>

          <div className="border-t border-border" />

          {/* Threshold configuration */}
          <section>

            <div className="flex items-center gap-2">

              <h2 className="text-base font-semibold text-slate-900">
                Batas Status Likuiditas
              </h2>

              <span
                title="Status ditentukan berdasarkan dua batas minimum."
              >
                <Info className="size-4 text-slate-400" />
              </span>

            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Tentukan batas minimum Normal dan Waspada.
              Status Bahaya akan ditentukan otomatis.
            </p>

            <div className="mt-3 divide-y divide-border">

              <ThresholdRow
                id="normal-min"
                label="Normal"
                color="bg-green-600"
                description={
                  validation.isValid
                    ? `${normal} atau lebih`
                    : 'Batas minimum kondisi Normal.'
                }
                value={draft.normalMin}
                unit={unit}
                error={validation.errors.normalMin}
                onChange={(value) =>
                  handleFieldChange(
                    'normalMin',
                    value
                  )
                }
              />

              <ThresholdRow
                id="warning-min"
                label="Waspada"
                color="bg-amber-400"
                description={
                  validation.isValid
                    ? `${warning} hingga kurang dari ${normal}`
                    : 'Batas minimum kondisi Waspada.'
                }
                value={draft.warningMin}
                unit={unit}
                error={validation.errors.warningMin}
                onChange={(value) =>
                  handleFieldChange(
                    'warningMin',
                    value
                  )
                }
              />

              <ThresholdRow
                label="Bahaya"
                color="bg-red-500"
                description={
                  validation.isValid
                    ? `Di bawah ${warning}`
                    : 'Mengikuti batas minimum Waspada.'
                }
                automatic
              />

            </div>

          </section>

          {/* Classification preview */}
          <ClassificationPreview
            parameters={draft}
            isValid={validation.isValid}
          />

        </div>

        {/* Form actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-4 md:px-7">

          <div className="flex items-center gap-2 text-xs text-muted-foreground">

            {hasChanges ? (
              <>
                <span className="size-2 rounded-full bg-amber-400" />
                Perubahan belum disimpan
              </>
            ) : (
              <>
                <CheckCircle2 className="size-4 text-primary" />
                Tidak ada perubahan
              </>
            )}

          </div>

          <div className="flex gap-3">

            <Button
              type="button"
              variant="outline"
              disabled={!hasChanges}
              onClick={handleCancel}
            >
              Batal
            </Button>

            <Button
              type="submit"
              disabled={
                !canEditParameters || isSaving || !hasChanges ||
                !validation.isValid
              }
              className="gap-2 px-5"
            >
              <Save className="size-4" />
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </Button>

          </div>

        </div>

      </form>

      {/* Active configuration summary */}
      <section className="rounded-xl border border-border bg-white p-5">

        <div className="flex items-center gap-2">

          <Clock className="size-4 text-slate-400" />

          <h2 className="text-sm font-semibold">
            Parameter Aktif
          </h2>

        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <p className="text-xs text-muted-foreground">
              Metode
            </p>
            <p className="mt-1 text-sm font-medium">
              {savedParameters.method === 'ratio'
                ? 'Rasio Likuiditas'
                : 'Nominal Saldo'}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Batas Normal
            </p>
            <p className="mt-1 text-sm font-semibold text-green-700">
              ≥ {formatThreshold(
                savedParameters.normalMin,
                savedParameters.method
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Batas Waspada
            </p>
            <p className="mt-1 text-sm font-semibold text-amber-700">
              ≥ {formatThreshold(
                savedParameters.warningMin,
                savedParameters.method
              )}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Terakhir diperbarui
            </p>
            <p className="mt-1 text-sm font-medium">
              {savedParameters.updatedAt
                ? formatDate(
                    savedParameters.updatedAt
                  )
                : 'Konfigurasi awal'}
            </p>
          </div>

        </div>

        <div className="mt-5 border-t border-border pt-4">

          <p className="text-xs leading-relaxed text-muted-foreground">
            Perubahan parameter hanya berlaku pada
            pemantauan berikutnya. Status dan parameter
            pada riwayat sebelumnya tetap dipertahankan.
          </p>

        </div>

      </section>

    </div>
  )
}
