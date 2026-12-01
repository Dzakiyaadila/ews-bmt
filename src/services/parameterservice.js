
import {
  DEFAULT_PARAMETERS,
  validateParameters,
} from '@/utils/liquidity'

export const PARAMETER_STORAGE_KEY =
  'ews_bmt_parameters'

/**
 * Get the current active configuration.
 */
export function getParameters() {
  try {
    const stored = localStorage.getItem(
      PARAMETER_STORAGE_KEY
    )

    if (stored !== null) {
      const parsed = JSON.parse(stored)

      if (validateParameters(parsed).isValid) {
        return {
          method: parsed.method,
          normalMin: Number(parsed.normalMin),
          warningMin: Number(parsed.warningMin),
          updatedAt: parsed.updatedAt || null,
        }
      }
    }
  } catch (error) {
    console.warn(
      'Gagal membaca parameter:',
      error
    )
  }

  return {
    ...DEFAULT_PARAMETERS,
    updatedAt: null,
  }
}

/**
 * Validate and save active parameters.
 */
export function saveParameters(parameters) {
  const validation = validateParameters(parameters)

  if (!validation.isValid) {
    throw new Error(
      'Parameter belum memenuhi aturan validasi.'
    )
  }

  const data = {
    method: parameters.method,
    normalMin: Number(parameters.normalMin),
    warningMin: Number(parameters.warningMin),
    updatedAt: new Date().toISOString(),
  }

  localStorage.setItem(
    PARAMETER_STORAGE_KEY,
    JSON.stringify(data)
  )

  return data
}
