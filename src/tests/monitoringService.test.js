
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest'

import {
  validateMonitoringInput,
  createMonitoringPreview,
  saveMonitoring,
  getMonitoringById,
  MONITORING_STORAGE_KEY,
} from '../services/monitoringService'

import {
  mockMonitoring,
  getMonitoringRecords,
} from '../data/mockMonitoring'

const input = {
  date: '2026-12-02',
  cash: '250000000',
  incomingInstallments: '120000000',
  savingsWithdrawal: '80000000',
  operationalExpenses: '50000000',
  otherLiabilities: '50000000',
}

const parameters = {
  method: 'ratio',
  normalMin: 120,
  warningMin: 100,
}

beforeEach(() => {
  const storage = new Map()

  vi.stubGlobal('localStorage', {
    getItem: (key) =>
      storage.has(key)
        ? storage.get(key)
        : null,

    setItem: (key, value) =>
      storage.set(key, String(value)),

    removeItem: (key) =>
      storage.delete(key),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Monitoring input validation', () => {

  it('accepts valid financial data', () => {
    expect(
      validateMonitoringInput(input).isValid
    ).toBe(true)
  })

  it('rejects an empty financial value', () => {
    expect(
      validateMonitoringInput({
        ...input,
        cash: '',
      }).isValid
    ).toBe(false)
  })

  it('rejects negative financial values', () => {
    expect(
      validateMonitoringInput({
        ...input,
        cash: '-1000',
      }).isValid
    ).toBe(false)
  })

  it('rejects invalid calendar dates', () => {
    expect(
      validateMonitoringInput({
        ...input,
        date: '2026-02-30',
      }).isValid
    ).toBe(false)
  })

  it('accepts zero financial values', () => {
    expect(
      validateMonitoringInput({
        ...input,
        otherLiabilities: '0',
      }).isValid
    ).toBe(true)
  })

})

describe('Monitoring preview and persistence', () => {

  it('creates correct calculation results', () => {
    const preview = createMonitoringPreview(
      input,
      parameters
    )

    expect(preview.predictedBalance)
      .toBe(190000000)

    expect(preview.status).toBe('normal')
  })

  it('does not save data during preview', () => {
    createMonitoringPreview(input, parameters)

    expect(
      localStorage.getItem(
        MONITORING_STORAGE_KEY
      )
    ).toBeNull()
  })

  it('saves new data without removing mock records', () => {
    const preview = createMonitoringPreview(
      input,
      parameters
    )

    saveMonitoring(preview)

    expect(getMonitoringRecords())
      .toHaveLength(mockMonitoring.length + 1)
  })

  it('prevents duplicate saves for the same ID', () => {
    const preview = createMonitoringPreview(
      input,
      parameters
    )

    saveMonitoring(preview)
    saveMonitoring(preview)

    const records = getMonitoringRecords()

    expect(
      records.filter(
        (item) => item.id === preview.id
      )
    ).toHaveLength(1)
  })

  it('preserves the original parameter snapshot', () => {
    const activeParameters = {
      ...parameters,
    }

    const preview = createMonitoringPreview(
      input,
      activeParameters
    )

    activeParameters.normalMin = 200

    saveMonitoring(preview)

    const saved = getMonitoringById(preview.id)

    expect(saved.parameters.normalMin)
      .toBe(120)

    expect(saved.status).toBe('normal')
  })

})
