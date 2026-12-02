
import {
  describe,
  it,
  expect,
} from 'vitest'

import {
  sortMonitoringRecords,
  filterMonitoringRecords,
  paginateRecords,
} from '../utils/monitoringFilters'

const records = [
  {
    id: 'MON-001',
    date: '2025-01-31',
    status: 'waspada',
  },
  {
    id: 'MON-002',
    date: '2025-02-28',
    status: 'normal',
  },
  {
    id: 'MON-003',
    date: '2025-03-31',
    status: 'bahaya',
  },
  {
    id: 'MON-004',
    date: '2025-03-31',
    status: 'normal',
    createdAt: '2025-03-31T08:00:00Z',
  },
]

describe('Monitoring sorting', () => {

  it('sorts records by newest date', () => {
    const result =
      sortMonitoringRecords(records)

    expect(result[0].date)
      .toBe('2025-03-31')

    expect(result.at(-1).date)
      .toBe('2025-01-31')
  })

  it('sorts same-date records by creation time', () => {
    const result =
      sortMonitoringRecords(records)

    expect(result[0].id)
      .toBe('MON-004')
  })

  it('does not mutate original records', () => {
    sortMonitoringRecords(records)

    expect(records[0].id)
      .toBe('MON-001')
  })

})

describe('Monitoring filters', () => {

  it('returns all records without filters', () => {
    expect(
      filterMonitoringRecords(records)
    ).toHaveLength(4)
  })

  it('filters records by status', () => {
    const result =
      filterMonitoringRecords(records, {
        status: 'normal',
      })

    expect(result).toHaveLength(2)

    expect(
      result.every(
        (item) => item.status === 'normal'
      )
    ).toBe(true)
  })

  it('searches ID case-insensitively', () => {
    const result =
      filterMonitoringRecords(records, {
        search: 'mon-002',
      })

    expect(result).toHaveLength(1)

    expect(result[0].id)
      .toBe('MON-002')
  })

  it('searches formatted Indonesian dates', () => {
    const result =
      filterMonitoringRecords(records, {
        search: 'Maret',
      })

    expect(result).toHaveLength(2)
  })

  it('filters inclusive date ranges', () => {
    const result =
      filterMonitoringRecords(records, {
        startDate: '2025-01-31',
        endDate: '2025-02-28',
      })

    expect(result).toHaveLength(2)
  })

  it('combines status and date filters', () => {
    const result =
      filterMonitoringRecords(records, {
        status: 'normal',
        startDate: '2025-03-01',
        endDate: '2025-03-31',
      })

    expect(result).toHaveLength(1)

    expect(result[0].id)
      .toBe('MON-004')
  })

  it('returns empty data when no records match', () => {
    const result =
      filterMonitoringRecords(records, {
        search: 'not-found',
      })

    expect(result).toEqual([])
  })

})

describe('Monitoring pagination', () => {

  it('returns the correct page items', () => {
    const result = paginateRecords(
      records,
      2,
      2
    )

    expect(result.items)
      .toEqual(records.slice(2, 4))

    expect(result.totalPages).toBe(2)

    expect(result.startItem).toBe(3)

    expect(result.endItem).toBe(4)
  })

  it('handles an out-of-range page', () => {
    const result = paginateRecords(
      records,
      99,
      2
    )

    expect(result.currentPage).toBe(2)

    expect(result.items).toHaveLength(2)
  })

  it('handles empty records', () => {
    const result = paginateRecords(
      [],
      1,
      5
    )

    expect(result.items).toEqual([])

    expect(result.totalRecords).toBe(0)

    expect(result.startItem).toBe(0)

    expect(result.endItem).toBe(0)
  })

})
