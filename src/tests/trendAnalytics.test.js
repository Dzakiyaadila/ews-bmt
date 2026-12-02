
import {
  describe,
  it,
  expect,
} from 'vitest'

import {
  getPresetDateRange,
  getTrendRecords,
  getTrendStatistics,
  getStatusDistribution,
  buildTrendChartData,
} from '../utils/trendAnalytics'

const records = [
  {
    id: 'MON-001',
    date: '2025-01-31',
    liquidityRatio: 100,
    predictedBalance: 20000000,
    status: 'waspada',
    parameters: {
      method: 'ratio',
      normalMin: 120,
      warningMin: 100,
    },
  },
  {
    id: 'MON-002',
    date: '2025-02-28',
    liquidityRatio: 90,
    predictedBalance: -5000000,
    status: 'bahaya',
    parameters: {
      method: 'ratio',
      normalMin: 120,
      warningMin: 100,
    },
  },
  {
    id: 'MON-003',
    date: '2025-03-31',
    liquidityRatio: 140,
    predictedBalance: 50000000,
    status: 'normal',
    parameters: {
      method: 'ratio',
      normalMin: 130,
      warningMin: 110,
    },
  },
  {
    id: 'MON-004',
    date: '2025-04-30',
    liquidityRatio: null,
    predictedBalance: 30000000,
    status: 'belum-dinilai',
    parameters: {
      method: 'ratio',
      normalMin: 120,
      warningMin: 100,
    },
  },
]

describe('Trend date filtering', () => {
  it('calculates an inclusive preset date range', () => {
    expect(
      getPresetDateRange(records, 30)
    ).toEqual({
      startDate: '2025-04-01',
      endDate: '2025-04-30',
    })
  })

  it('handles an empty dataset', () => {
    expect(
      getPresetDateRange([], 30)
    ).toEqual({
      startDate: '',
      endDate: '',
    })
  })

  it('returns records in chronological order', () => {
    const result = getTrendRecords(
      [...records].reverse()
    )

    expect(result.map((item) => item.id))
      .toEqual([
        'MON-001',
        'MON-002',
        'MON-003',
        'MON-004',
      ])
  })

  it('filters inclusive custom date ranges', () => {
    const result = getTrendRecords(
      records,
      {
        startDate: '2025-02-28',
        endDate: '2025-03-31',
      }
    )

    expect(result.map((item) => item.id))
      .toEqual(['MON-002', 'MON-003'])
  })

  it('rejects reversed date ranges', () => {
    expect(
      getTrendRecords(records, {
        startDate: '2025-04-30',
        endDate: '2025-01-31',
      })
    ).toEqual([])
  })
})

describe('Trend statistics', () => {
  it('calculates the average using valid ratios only', () => {
    const result =
      getTrendStatistics(records)

    expect(result.validRatioCount).toBe(3)

    expect(result.average)
      .toBeCloseTo(110, 5)
  })

  it('finds the highest and lowest ratios', () => {
    const result =
      getTrendStatistics(records)

    expect(result.highest.id)
      .toBe('MON-003')

    expect(result.lowest.id)
      .toBe('MON-002')
  })

  it('does not replace a missing latest ratio', () => {
    const result =
      getTrendStatistics(records)

    expect(result.latestRecord.id)
      .toBe('MON-004')

    expect(result.latestRatio).toBeNull()
  })

  it('calculates changes in percentage points', () => {
    const result =
      getTrendStatistics(
        records.slice(0, 3)
      )

    expect(result.latestRatio).toBe(140)

    expect(result.previousRatio).toBe(90)

    expect(result.change).toBe(50)
  })

  it('does not calculate change when a ratio is missing', () => {
    const result =
      getTrendStatistics(records)

    expect(result.change).toBeNull()
  })

  it('handles an empty dataset without invalid statistics', () => {
    const result =
      getTrendStatistics([])

    expect(result.totalRecords).toBe(0)

    expect(result.average).toBeNull()

    expect(result.highest).toBeNull()

    expect(result.lowest).toBeNull()

    expect(result.change).toBeNull()
  })
})

describe('Historical status distribution', () => {
  it('counts historical statuses without reclassification', () => {
    const result =
      getStatusDistribution(records)

    expect(
      result.map((item) => item.count)
    ).toEqual([1, 1, 1, 1])

    expect(
      result.map((item) => item.percentage)
    ).toEqual([25, 25, 25, 25])
  })

  it('handles unknown statuses and empty records', () => {
    const result = getStatusDistribution([
      { status: 'unknown' },
    ])

    expect(result[3].count).toBe(1)

    expect(result[3].percentage).toBe(100)

    expect(
      getStatusDistribution([]).every(
        (item) => item.percentage === 0
      )
    ).toBe(true)
  })
})

describe('Trend chart data', () => {
  it('preserves different historical ratio thresholds', () => {
    const result =
      buildTrendChartData(records)

    expect(result[0].normalMin)
      .toBe(120)

    expect(result[2].normalMin)
      .toBe(130)

    expect(result[2].warningMin)
      .toBe(110)
  })

  it('preserves null ratios and separates nominal thresholds', () => {
    const nominalRecord = {
      ...records[3],
      parameters: {
        method: 'nominal',
        normalMin: 5000000,
        warningMin: 2000000,
      },
    }

    const result = buildTrendChartData([
      nominalRecord,
    ])

    expect(result[0].ratio).toBeNull()

    expect(result[0].normalMin).toBeNull()

    expect(result[0].warningMin).toBeNull()

    expect(result[0].nominalNormalMin)
      .toBe(5000000)

    expect(result[0].nominalWarningMin)
      .toBe(2000000)

    expect(result[0].balance)
      .toBe(30000000)
  })
})
