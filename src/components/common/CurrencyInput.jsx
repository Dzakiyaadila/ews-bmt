
import { Input } from '@/components/ui/input'

const formatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
})

export default function CurrencyInput({
  id,
  value,
  onChange,
  error,
  placeholder = '0',
  disabled = false,
}) {
  const displayValue =
    value === ''
      ? ''
      : formatter.format(Number(value))

  function handleChange(event) {
    const raw = event.target.value

    if (!/^[\d.]*$/.test(raw)) return

    const digits = raw.replace(/\D/g, '')

    if (digits.length > 15) return

    onChange(digits)
  }

  return (
    <div className="space-y-1.5">
      <div className="relative">

        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
          Rp
        </span>

        <Input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : undefined
          }
          className={`
            h-11 pl-10 tabular-nums
            ${error ? 'border-red-400' : ''}
          `}
        />

      </div>

      {error && (
        <p
          id={`${id}-error`}
          className="text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  )
}
