
export const DEFAULT_PARAMETERS = {
  method: 'ratio',
  normalMin: 120,
  warningMin: 100,
}

const rawMonitoring = [
  {
    id: 'MON-001',
    date: '2025-01-31',
    cash: 170000000,
    incomingInstallments: 30000000,
    savingsWithdrawal: 90000000,
    operationalExpenses: 45000000,
    otherLiabilities: 25000000,
  },
  {
    id: 'MON-002',
    date: '2025-02-28',
    cash: 187500000,
    incomingInstallments: 40000000,
    savingsWithdrawal: 100000000,
    operationalExpenses: 45000000,
    otherLiabilities: 25000000,
  },
  {
    id: 'MON-003',
    date: '2025-03-31',
    cash: 174240000,
    incomingInstallments: 25000000,
    savingsWithdrawal: 100000000,
    operationalExpenses: 50000000,
    otherLiabilities: 30000000,
  },
  {
    id: 'MON-004',
    date: '2025-04-30',
    cash: 249000000,
    incomingInstallments: 70000000,
    savingsWithdrawal: 110000000,
    operationalExpenses: 55000000,
    otherLiabilities: 35000000,
  },
  {
    id: 'MON-005',
    date: '2025-05-31',
    cash: 201000000,
    incomingInstallments: 30000000,
    savingsWithdrawal: 90000000,
    operationalExpenses: 50000000,
    otherLiabilities: 30000000,
  },
  {
    id: 'MON-006',
    date: '2025-06-30',
    cash: 250000000,
    incomingInstallments: 120000000,
    savingsWithdrawal: 80000000,
    operationalExpenses: 50000000,
    otherLiabilities: 50000000,
  },
]

export const mockMonitoring = rawMonitoring.map((item) => {
  const totalLiabilities =
    item.savingsWithdrawal +
    item.operationalExpenses +
    item.otherLiabilities

  const totalAvailableFunds =
    item.cash + item.incomingInstallments

  const predictedBalance =
    totalAvailableFunds - totalLiabilities

  const liquidityRatio =
    totalLiabilities > 0
      ? (item.cash / totalLiabilities) * 100
      : null

  let status = 'belum-dinilai'

  if (liquidityRatio !== null) {
    if (liquidityRatio >= DEFAULT_PARAMETERS.normalMin) {
      status = 'normal'
    } else if (
      liquidityRatio >= DEFAULT_PARAMETERS.warningMin
    ) {
      status = 'waspada'
    } else {
      status = 'bahaya'
    }
  }

  return {
    ...item,
    totalAvailableFunds,
    totalLiabilities,
    predictedBalance,
    liquidityRatio,
    status,
    parameters: { ...DEFAULT_PARAMETERS },
  }
})

export function getMonitoringRecords() {
  try {
    const stored = localStorage.getItem('ews_bmt_monitoring')

    if (stored !== null) {
      const parsed = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.warn('Gagal membaca data pemantauan:', error)
  }

  return mockMonitoring
}
