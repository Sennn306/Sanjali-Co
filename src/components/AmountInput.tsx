import { formatNumberInput, parseAmountInput } from '../utils/format'

interface AmountInputProps {
  id?: string
  value: number
  onChange: (value: number) => void
  placeholder?: string
  required?: boolean
  className?: string
  autoFocus?: boolean
}

export function AmountInput({
  id,
  value,
  onChange,
  placeholder = '0',
  required = false,
  className = '',
  autoFocus = false,
}: AmountInputProps) {
  const displayValue = value > 0 ? formatNumberInput(value) : ''

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#1B264F]/60">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={(e) => onChange(parseAmountInput(e.target.value))}
        placeholder={placeholder}
        required={required}
        autoFocus={autoFocus}
        className={`w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 pl-11 pr-4 py-3 text-base font-bold text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition ${className}`}
      />
    </div>
  )
}
