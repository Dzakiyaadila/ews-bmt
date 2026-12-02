
import {
  calculateMonitoring,
  parseNumber,
} from '@/utils/liquidity'

import {
  getMonitoringRecords,
} from '@/data/mockMonitoring'

import {
  getParameters,
} from '@/services/parameterService'

export const MONITORING_STORAGE_KEY =
  'ews_bmt_monitoring'

export const FINANCIAL_FIELDS = [
  {
    name: 'cash',
    label: 'Kas Tersedia',
    description: 'Jumlah kas pada awal periode.',
  },
  {
    name: 'incomingInstallments',
    label: 'Angsuran Masuk',
    description: 'Estimasi penerimaan angsuran.',
  },
  {
    name: 'savingsWithdrawal',
    label: 'Penarikan Simpanan',
    description: 'Estimasi penarikan dana anggota.',
  },
  {
    name: 'operationalExpenses',
    label: 'Pengeluaran Operasional',
    description: 'Estimasi biaya operasional BMT.',
  },
  {
    name: 'otherLiabilities',
    label: 'Kewajiban Lainnya',
    description: 'Kewajiban pembayaran lainnya.',
  },
]

export function getTodayDate() {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(new Date())
}

export function validateMonitoringInput(input) {
  const errors = {}

  const date = input?.date

  const parsedDate =
    typeof date === 'string'
      ? new Date(`${date}T00:00:00Z`)
      : new Date(NaN)

  const validDate =
    typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date

  if (!validDate) {
    errors.date = 'Tanggal pemantauan wajib valid.'
  }

  for (const field of FINANCIAL_FIELDS) {
    const amount = parseNumber(input?.[field.name])

    if (amount === null) {
      errors[field.name] =
        `${field.label} wajib diisi.`
    } else if (
      amount < 0 ||
      !Number.isSafeInteger(amount)
    ) {
      errors[field.name] =
        'Masukkan nominal rupiah yang valid.'
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function createMonitoringPreview(
  input,
  parameters = getParameters()
) {
  const validation =
    validateMonitoringInput(input)

  if (!validation.isValid) {
    throw new Error('Data pemantauan belum valid.')
  }

  const result = calculateMonitoring(
    input,
    parameters
  )

  return {
    id: crypto.randomUUID(),
    date: input.date,
    ...result,
  }
}

export function saveMonitoring(record) {
  if (!record?.id) {
    throw new Error('Identitas pemantauan tidak valid.')
  }

  const validation =
    validateMonitoringInput(record)

  if (!validation.isValid) {
    throw new Error('Data pemantauan tidak valid.')
  }

  const records = getMonitoringRecords()

  // Mencegah penyimpanan preview yang sama dua kali
  const existing = records.find(
    (item) => item.id === record.id
  )

  if (existing) {
    return existing
  }

  // Hitung ulang menggunakan parameter snapshot,
  // bukan konfigurasi aktif terbaru.
  const result = calculateMonitoring(
    record,
    record.parameters
  )

  const savedRecord = {
    id: record.id,
    date: record.date,
    ...result,
    createdAt: new Date().toISOString(),
  }

  const updatedRecords = [
    ...records,
    savedRecord,
  ]

  localStorage.setItem(
    MONITORING_STORAGE_KEY,
    JSON.stringify(updatedRecords)
  )

  return savedRecord
}

export function getMonitoringById(id) {
  return getMonitoringRecords().find(
    (record) => record.id === id
  ) || null
}
