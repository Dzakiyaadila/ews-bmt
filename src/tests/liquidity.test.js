
import {
  describe,
  it,
  expect,
} from 'vitest'

import {
  DEFAULT_PARAMETERS,
  validateParameters,
  classifyLiquidity,
  calculateMonitoring,
} from '../utils/liquidity'

const ratioParameters = {
  method: 'ratio',
  normalMin: 120,
  warningMin: 100,
}

const nominalParameters = {
  method: 'nominal',
  normalMin: 5000000,
  warningMin: 2000000,
}

const monitoringInput = {
  cash: 250000000,
  incomingInstallments: 120000000,
  savingsWithdrawal: 80000000,
  operationalExpenses: 50000000,
  otherLiabilities: 50000000,
}

describe('Parameter validation', () => {
  it('accepts valid ratio parameters', () => {
    expect(
      validateParameters(ratioParameters).isValid
    ).toBe(true)
  })

  it('accepts valid nominal parameters', () => {
    expect(
      validateParameters(nominalParameters).isValid
    ).toBe(true)
  })

  it('rejects empty thresholds', () => {
    expect(
      validateParameters({
        ...ratioParameters,
        normalMin: '',
      }).isValid
    ).toBe(false)
  })

  it('rejects invalid numeric thresholds', () => {
    expect(
      validateParameters({
        ...ratioParameters,
        normalMin: 'abc',
      }).isValid
    ).toBe(false)
  })

  it('rejects equal thresholds', () => {
    expect(
      validateParameters({
        ...ratioParameters,
        normalMin: 100,
        warningMin: 100,
      }).isValid
    ).toBe(false)
  })

  it('rejects reversed thresholds', () => {
    expect(
      validateParameters({
        ...ratioParameters,
        normalMin: 90,
      }).isValid
    ).toBe(false)
  })

  it('rejects negative ratio thresholds', () => {
    expect(
      validateParameters({
        ...ratioParameters,
        warningMin: -10,
      }).isValid
    ).toBe(false)
  })

  it('rejects unsupported assessment methods', () => {
    expect(
      validateParameters({
        ...ratioParameters,
        method: 'unknown',
      }).isValid
    ).toBe(false)
  })
})

describe('Ratio classification', () => {
  it('classifies the normal boundary as normal', () => {
    expect(
      classifyLiquidity(120, ratioParameters)
    ).toBe('normal')
  })

  it('classifies values above normal as normal', () => {
    expect(
      classifyLiquidity(150, ratioParameters)
    ).toBe('normal')
  })

  it('classifies the warning boundary as warning', () => {
    expect(
      classifyLiquidity(100, ratioParameters)
    ).toBe('waspada')
  })

  it('classifies values below normal as warning', () => {
    expect(
      classifyLiquidity(119.99, ratioParameters)
    ).toBe('waspada')
  })

  it('classifies values below warning as danger', () => {
    expect(
      classifyLiquidity(99.99, ratioParameters)
    ).toBe('bahaya')
  })

  it('does not classify null values as zero', () => {
    expect(
      classifyLiquidity(null, ratioParameters)
    ).toBe('belum-dinilai')
  })
})

describe('Nominal classification', () => {
  it('classifies the normal boundary correctly', () => {
    expect(
      classifyLiquidity(
        5000000,
        nominalParameters
      )
    ).toBe('normal')
  })

  it('classifies the warning boundary correctly', () => {
    expect(
      classifyLiquidity(
        2000000,
        nominalParameters
      )
    ).toBe('waspada')
  })

  it('classifies negative balances as danger', () => {
    expect(
      classifyLiquidity(
        -1000000,
        nominalParameters
      )
    ).toBe('bahaya')
  })
})

describe('Monitoring calculation', () => {
  it('calculates total liabilities correctly', () => {
    const result = calculateMonitoring(
      monitoringInput,
      DEFAULT_PARAMETERS
    )

    expect(result.totalLiabilities)
      .toBe(180000000)
  })

  it('calculates available funds correctly', () => {
    const result = calculateMonitoring(
      monitoringInput,
      DEFAULT_PARAMETERS
    )

    expect(result.totalAvailableFunds)
      .toBe(370000000)
  })

  it('calculates predicted balance correctly', () => {
    const result = calculateMonitoring(
      monitoringInput,
      DEFAULT_PARAMETERS
    )

    expect(result.predictedBalance)
      .toBe(190000000)
  })

  it('calculates liquidity ratio correctly', () => {
    const result = calculateMonitoring(
      monitoringInput,
      DEFAULT_PARAMETERS
    )

    expect(result.liquidityRatio)
      .toBeCloseTo(138.8889, 4)
  })

  it('returns the correct liquidity status', () => {
    const result = calculateMonitoring(
      monitoringInput,
      DEFAULT_PARAMETERS
    )

    expect(result.status).toBe('normal')
  })

  it('uses the selected nominal method', () => {
    const result = calculateMonitoring(
      monitoringInput,
      nominalParameters
    )

    expect(result.assessmentValue)
      .toBe(190000000)

    expect(result.status)
      .toBe('normal')
  })

  it('handles zero liabilities without dividing by zero', () => {
    const result = calculateMonitoring(
      {
        ...monitoringInput,
        savingsWithdrawal: 0,
        operationalExpenses: 0,
        otherLiabilities: 0,
      },
      ratioParameters
    )

    expect(result.liquidityRatio).toBeNull()

    expect(result.status)
      .toBe('belum-dinilai')
  })

  it('rejects negative financial inputs', () => {
    expect(() =>
      calculateMonitoring({
        ...monitoringInput,
        cash: -1000,
      })
    ).toThrow()
  })

  it('rejects missing financial inputs', () => {
    expect(() =>
      calculateMonitoring({
        ...monitoringInput,
        cash: '',
      })
    ).toThrow()
  })

  it('stores an independent parameter snapshot', () => {
    const parameters = {
      ...ratioParameters,
    }

    const result = calculateMonitoring(
      monitoringInput,
      parameters
    )

    parameters.normalMin = 150

    expect(result.parameters.normalMin)
      .toBe(120)

    expect(result.status)
      .toBe('normal')
  })
})
