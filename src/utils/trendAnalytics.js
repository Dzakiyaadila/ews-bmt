
import {
  sortMonitoringRecords,
  filterMonitoringRecords,
} from './monitoringFilters'

export const STATUS_DEFINITIONS = [
  {
    status: 'normal',
    label: 'Normal',
    color: '#16803D',
  },
  {
    status: 'waspada',
    label: 'Waspada',
    color: '#EAB308',
  },
  {
    status: 'bahaya',
    label: 'Bahaya',
    color: '#DC2626',
  },
  {
    status: 'belum-dinilai',
    label: 'Belum dinilai',
    color: '#94A3B8',
  },
]

function isValidNumber(value) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  )
}

export function getPresetDateRange(
  records,
  days
) {
  const latest =
    sortMonitoringRecords(records)[0]

  if (
    !latest ||
    !Number.isSafeInteger(days) ||
    days < 1
  ) {
    return {
      startDate: '',
      endDate: '',
    }
  }

  const start = new Date(
    `${latest.date}T00:00:00Z`
  )

  start.setUTCDate(
    start.getUTCDate() - (days - 1)
  )

  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: latest.date,
  }
}

export function getTrendRecords(
  records,
  filters = {}
) {
  const {
    startDate = '',
    endDate = '',
  } = filters

  if (
    startDate &&
    endDate &&
    startDate > endDate
  ) {
    return []
  }

  return filterMonitoringRecords(
    records,
    {
      startDate,
      endDate,
    }
  ).reverse()
}

export function getTrendStatistics(records) {
  const sorted =
    sortMonitoringRecords(records)

  const validRatios = sorted.filter(
    (record) =>
      isValidNumber(record.liquidityRatio)
  )

  const latestRecord = sorted[0] || null

  const latestRatio = isValidNumber(
    latestRecord?.liquidityRatio
  )
    ? latestRecord.liquidityRatio
    : null

  const previousRatio = isValidNumber(
    sorted[1]?.liquidityRatio
  )
    ? sorted[1].liquidityRatio
    : null

  const highest = validRatios.reduce(
    (best, record) =>
      !best ||
      record.liquidityRatio >
        best.liquidityRatio
        ? record
        : best,
    null
  )

  const lowest = validRatios.reduce(
    (best, record) =>
      !best ||
      record.liquidityRatio <
        best.liquidityRatio
        ? record
        : best,
    null
  )

  const average =
    validRatios.length > 0
      ? validRatios.reduce(
          (sum, record) =>
            sum + record.liquidityRatio,
          0
        ) / validRatios.length
      : null

  const change =
    latestRatio !== null &&
    previousRatio !== null
      ? latestRatio - previousRatio
      : null

  return {
    totalRecords: sorted.length,
    validRatioCount: validRatios.length,
    latestRecord,
    latestRatio,
    previousRatio,
    highest,
    lowest,
    average,
    change,
  }
}

export function getStatusDistribution(records) {
  const counts = {
    normal: 0,
    waspada: 0,
    bahaya: 0,
    'belum-dinilai': 0,
  }

  for (const record of records) {
    const status = Object.hasOwn(
      counts,
      record.status
    )
      ? record.status
      : 'belum-dinilai'

    counts[status] += 1
  }

  return STATUS_DEFINITIONS.map((item) => ({
    ...item,
    count: counts[item.status],
    percentage:
      records.length > 0
        ? (
            counts[item.status] /
            records.length
          ) * 100
        : 0,
  }))
}

export function buildTrendChartData(records) {
  const sorted = sortMonitoringRecords(
    records
  ).reverse()

  return sorted.map((record, index) => {
    const isRatio =
      record.parameters?.method === 'ratio'

    const isNominal =
      record.parameters?.method === 'nominal'

    return {
      id: record.id,
      index,
      date: record.date,
      status: record.status,
      method: record.parameters?.method || null,

      ratio: isValidNumber(record.liquidityRatio)
        ? record.liquidityRatio
        : null,

      balance: isValidNumber(record.predictedBalance)
        ? record.predictedBalance
        : null,

      normalMin:
        isRatio &&
        isValidNumber(record.parameters.normalMin)
          ? record.parameters.normalMin
          : null,

      warningMin:
        isRatio &&
        isValidNumber(record.parameters.warningMin)
          ? record.parameters.warningMin
          : null,

      nominalNormalMin:
        isNominal &&
        isValidNumber(record.parameters.normalMin)
          ? record.parameters.normalMin
          : null,

      nominalWarningMin:
        isNominal &&
        isValidNumber(record.parameters.warningMin)
          ? record.parameters.warningMin
          : null,
    }
  })
}
