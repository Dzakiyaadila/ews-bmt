
export const DEFAULT_PARAMETERS = {
  method: 'ratio',
  normalMin: 120,
  warningMin: 100,
}

export const METHOD_DEFAULTS = {
  ratio: {
    normalMin: 120,
    warningMin: 100,
  },
  nominal: {
    normalMin: 5000000,
    warningMin: 2000000,
  },
}

export const ASSESSMENT_METHODS = {
  ratio: 'Rasio Likuiditas',
  nominal: 'Saldo Prediksi',
}

/**
 * Convert a valid numeric input into a number.
 * Empty and invalid values return null.
 */
export function parseNumber(value) {
  if (
    typeof value !== 'number' &&
    typeof value !== 'string'
  ) {
    return null
  }

  if (
    typeof value === 'string' &&
    value.trim() === ''
  ) {
    return null
  }

  const number = Number(value)

  return Number.isFinite(number) ? number : null
}

/**
 * Validate classification parameters.
 */
export function validateParameters(parameters) {
  const errors = {}

  if (
    !parameters ||
    !Object.hasOwn(
      ASSESSMENT_METHODS,
      parameters.method
    )
  ) {
    errors.method = 'Metode penilaian tidak valid.'
  }

  const normal = parseNumber(parameters?.normalMin)
  const warning = parseNumber(parameters?.warningMin)

  if (normal === null) {
    errors.normalMin =
      'Batas minimum Normal wajib berupa angka.'
  }

  if (warning === null) {
    errors.warningMin =
      'Batas minimum Waspada wajib berupa angka.'
  }

  if (parameters?.method === 'ratio') {
    if (normal !== null && normal < 0) {
      errors.normalMin =
        'Batas rasio tidak boleh negatif.'
    }

    if (warning !== null && warning < 0) {
      errors.warningMin =
        'Batas rasio tidak boleh negatif.'
    }
  }

  if (
    normal !== null &&
    warning !== null &&
    normal <= warning
  ) {
    errors.normalMin =
      'Batas Normal harus lebih besar dari Waspada.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

/**
 * Classify a numeric indicator.
 */
export function classifyLiquidity(
  value,
  parameters = DEFAULT_PARAMETERS
) {
  const number = parseNumber(value)

  if (
    number === null ||
    !validateParameters(parameters).isValid
  ) {
    return 'belum-dinilai'
  }

  const normalMin = Number(parameters.normalMin)
  const warningMin = Number(parameters.warningMin)

  if (number >= normalMin) {
    return 'normal'
  }

  if (number >= warningMin) {
    return 'waspada'
  }

  return 'bahaya'
}

/**
 * Calculate monitoring results from financial input.
 *
 * Financial formulas are for prototype simulation.
 */
export function calculateMonitoring(
  input,
  parameters = DEFAULT_PARAMETERS
) {
  if (!validateParameters(parameters).isValid) {
    throw new Error('Parameter likuiditas tidak valid.')
  }

  const fields = [
    'cash',
    'incomingInstallments',
    'savingsWithdrawal',
    'operationalExpenses',
    'otherLiabilities',
  ]

  const amounts = {}

  for (const field of fields) {
    const value = parseNumber(input?.[field])

    if (
      value === null ||
      !Number.isSafeInteger(value) ||
      value < 0
    ) {
      throw new Error(
        `Data keuangan tidak valid: ${field}`
      )
    }

    amounts[field] = value
  }

  const totalLiabilities =
    amounts.savingsWithdrawal +
    amounts.operationalExpenses +
    amounts.otherLiabilities

  const totalAvailableFunds =
    amounts.cash +
    amounts.incomingInstallments

  const predictedBalance =
    totalAvailableFunds - totalLiabilities

  if (
    !Number.isSafeInteger(totalLiabilities) ||
    !Number.isSafeInteger(totalAvailableFunds) ||
    !Number.isSafeInteger(predictedBalance)
  ) {
    throw new Error('Nominal keuangan terlalu besar.')
  }

  const liquidityRatio =
    totalLiabilities > 0
      ? (amounts.cash / totalLiabilities) * 100
      : null

  const assessmentValue =
    parameters.method === 'ratio'
      ? liquidityRatio
      : predictedBalance

  const status = classifyLiquidity(
    assessmentValue,
    parameters
  )

  return {
    ...amounts,
    totalLiabilities,
    totalAvailableFunds,
    predictedBalance,
    liquidityRatio,
    assessmentValue,
    status,

    // Historical parameter snapshot
    parameters: {
      ...parameters,
      normalMin: Number(parameters.normalMin),
      warningMin: Number(parameters.warningMin),
    },
  }
}
