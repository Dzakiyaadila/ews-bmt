import { useOrganizationData } from '@/hooks/useOrganizationData'

import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import {
  Calculator,
  CalendarDays,
  Info,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
} from 'lucide-react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import CurrencyInput from '@/components/common/CurrencyInput'

import {
  FINANCIAL_FIELDS,
  getTodayDate,
  validateMonitoringInput,
  createMonitoringPreview,
} from '@/services/monitoringService'



import {
  formatCurrency,
} from '@/utils/formatters'

function createInitialForm(previousData) {
  const form = {
    date: previousData?.date || getTodayDate(),
  }

  for (const field of FINANCIAL_FIELDS) {
    form[field.name] =
      previousData?.[field.name] != null
        ? String(previousData[field.name])
        : ''
  }

  return form
}

export default function MonitoringInputPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState(() =>
    createInitialForm(location.state?.draft)
  )

  const [errors, setErrors] = useState({})

  const { parameters, canCreateMonitoring } = useOrganizationData()

  const isRatio = parameters.method === 'ratio'

  function formatThreshold(value) {
    return isRatio
      ? `${value.toLocaleString('id-ID')}%`
      : formatCurrency(value)
  }

  function handleChange(name, value) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }))
  }

  function handleReset() {
    setForm(createInitialForm())
    setErrors({})
  }

  function handleDemoData() {
    setForm({
      date: getTodayDate(),
      cash: '250000000',
      incomingInstallments: '120000000',
      savingsWithdrawal: '80000000',
      operationalExpenses: '50000000',
      otherLiabilities: '50000000',
    })

    setErrors({})
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!canCreateMonitoring) { toast.error('Anda tidak memiliki izin membuat pemantauan.'); return }

    const validation =
      validateMonitoringInput(form)

    setErrors(validation.errors)

    if (!validation.isValid) {
      toast.error('Lengkapi data pemantauan.')
      return
    }

    try {
      const preview = createMonitoringPreview(
        form,
        parameters
      )

      navigate('/monitoring/result', {
        state: { preview },
      })
    } catch (error) {
      toast.error(error.message)
    }
  }

  function renderField(name) {
    const field = FINANCIAL_FIELDS.find(
      (item) => item.name === name
    )

    return (
      <div className="space-y-2">

        <Label htmlFor={field.name}>
          {field.label}
        </Label>

        <CurrencyInput
          id={field.name}
          value={form[field.name]}
          onChange={(value) =>
            handleChange(field.name, value)
          }
          error={errors[field.name]}
        />

        <p className="text-xs text-muted-foreground">
          {field.description}
        </p>

      </div>
    )
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-[28px]">
          Input Pemantauan
        </h1>

        <p className="mt-1.5 text-sm text-muted-foreground">
          Masukkan data keuangan untuk mengetahui
          kondisi likuiditas BMT.
        </p>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">

        {/* Monitoring form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="min-w-0 rounded-xl border border-border bg-white"
        >

          <div className="space-y-7 p-5 md:p-7">

            {/* Date */}
            <section className="space-y-4">

              <div className="flex items-center gap-2.5">
                <CalendarDays className="size-5 text-primary" />

                <h2 className="text-base font-semibold">
                  Data Pemantauan
                </h2>
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">
                  Tanggal Pemantauan
                </Label>

                <Input
                  id="date"
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    handleChange(
                      'date',
                      event.target.value
                    )
                  }
                  aria-invalid={Boolean(errors.date)}
                  className="h-11 max-w-sm"
                />

                {errors.date && (
                  <p className="text-xs text-red-600">
                    {errors.date}
                  </p>
                )}
              </div>

            </section>

            <div className="border-t border-border" />

            {/* Cash */}
            <section className="space-y-4">

              <div className="flex items-center gap-2.5">
                <Wallet className="size-5 text-primary" />

                <h2 className="text-base font-semibold">
                  Kas Tersedia
                </h2>
              </div>

              {renderField('cash')}

            </section>

            <div className="border-t border-border" />

            {/* Incoming funds */}
            <section className="space-y-4">

              <div className="flex items-center gap-2.5">
                <ArrowDownLeft className="size-5 text-primary" />

                <h2 className="text-base font-semibold">
                  Penerimaan
                </h2>
              </div>

              {renderField('incomingInstallments')}

            </section>

            <div className="border-t border-border" />

            {/* Liabilities */}
            <section className="space-y-4">

              <div className="flex items-center gap-2.5">
                <ArrowUpRight className="size-5 text-primary" />

                <h2 className="text-base font-semibold">
                  Pengeluaran dan Kewajiban
                </h2>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                {renderField('savingsWithdrawal')}

                {renderField('operationalExpenses')}

                {renderField('otherLiabilities')}

              </div>

            </section>

            <div className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              Masukkan angka 0 jika tidak terdapat
              penerimaan atau kewajiban pada komponen
              yang bersangkutan.
            </div>

          </div>

          {/* Form actions */}
          <div className="flex flex-wrap justify-between gap-3 border-t border-border p-5 md:px-7">

            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="gap-2"
            >
              <RotateCcw className="size-4" />
              Reset
            </Button>

            <Button
              type="submit"
              className="gap-2 px-5"
            >
              <Calculator className="size-4" />
              Hitung & Lihat Hasil
            </Button>

          </div>

        </form>

        {/* Right panel */}
        <aside className="min-w-0 space-y-4">

          {/* Active parameters */}
          <section className="rounded-xl border border-border bg-white p-5">

            <div className="flex items-center gap-2">
              <Info className="size-4 text-primary" />

              <h2 className="text-sm font-semibold">
                Parameter Pemantauan
              </h2>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Konfigurasi yang digunakan pada
              pemantauan ini.
            </p>

            <div className="mt-5 rounded-lg bg-green-50 p-3">

              <p className="text-xs text-green-700">
                Metode Penilaian
              </p>

              <p className="mt-1 text-sm font-semibold text-green-800">
                {isRatio
                  ? 'Rasio Likuiditas'
                  : 'Nominal Saldo Prediksi'}
              </p>

            </div>

            <div className="mt-4 divide-y divide-border">

              <div className="py-3">
                <p className="text-xs font-semibold text-green-700">
                  Normal
                </p>

                <p className="mt-1 text-sm font-medium">
                  ≥ {formatThreshold(parameters.normalMin)}
                </p>
              </div>

              <div className="py-3">
                <p className="text-xs font-semibold text-amber-700">
                  Waspada
                </p>

                <p className="mt-1 text-xs leading-relaxed">
                  {formatThreshold(parameters.warningMin)}
                  {' hingga kurang dari '}
                  {formatThreshold(parameters.normalMin)}
                </p>
              </div>

              <div className="py-3">
                <p className="text-xs font-semibold text-red-700">
                  Bahaya
                </p>

                <p className="mt-1 text-sm font-medium">
                  Di bawah{' '}
                  {formatThreshold(parameters.warningMin)}
                </p>
              </div>

            </div>

          </section>

          {/* Example input helper */}
          <section className="rounded-xl border border-green-100 bg-green-50/60 p-5">

            <h2 className="text-sm font-semibold text-green-800">
              EWS Likuiditas BMT
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-green-700">
              Isi contoh untuk mempelajari perhitungan.
              Jangan simpan angka contoh sebagai data keuangan BMT.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={handleDemoData}
              className="mt-4 w-full border-green-200 bg-white text-green-700"
            >
              Isi Contoh Data
            </Button>

          </section>

        </aside>

      </div>

    </div>
  )
}
