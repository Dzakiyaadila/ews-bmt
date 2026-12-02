
import { formatDate } from './formatters'

export function sortMonitoringRecords(records) {
  return [...records].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (b.createdAt || '').localeCompare(
        a.createdAt || ''
      )
  )
}

export function filterMonitoringRecords(
  records,
  filters = {}
) {
  const {
    search = '',
    startDate = '',
    endDate = '',
    status = 'all',
  } = filters

  const keyword = search.trim().toLowerCase()

  return sortMonitoringRecords(records).filter(
    (record) => {
      const searchableText = [
        record.id,
        record.date,
        formatDate(record.date),
        record.status,
      ]
        .join(' ')
        .toLowerCase()

      const matchesSearch =
        !keyword ||
        searchableText.includes(keyword)

      const matchesStartDate =
        !startDate ||
        record.date >= startDate

      const matchesEndDate =
        !endDate ||
        record.date <= endDate

      const matchesStatus =
        status === 'all' ||
        record.status === status

      return (
        matchesSearch &&
        matchesStartDate &&
        matchesEndDate &&
        matchesStatus
      )
    }
  )
}

export function paginateRecords(
  records,
  page = 1,
  pageSize = 5
) {
  const size =
    Number.isSafeInteger(pageSize) &&
    pageSize > 0
      ? pageSize
      : 5

  const totalRecords = records.length

  const totalPages = Math.max(
    1,
    Math.ceil(totalRecords / size)
  )

  const currentPage = Math.min(
    Math.max(1, Math.trunc(page) || 1),
    totalPages
  )

  const startIndex =
    (currentPage - 1) * size

  const items = records.slice(
    startIndex,
    startIndex + size
  )

  return {
    items,
    currentPage,
    totalPages,
    totalRecords,
    startItem:
      totalRecords === 0
        ? 0
        : startIndex + 1,
    endItem: startIndex + items.length,
  }
}
