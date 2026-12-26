const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatRupiah(value: number): string {
  const safeValue = Number.isFinite(value) ? Math.round(value) : 0
  return rupiahFormatter.format(safeValue).replace(/\s/g, '')
}

function formatTrimmedDecimal(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return rounded
    .toFixed(1)
    .replace(/\.0$/, '')
    .replace('.', ',')
}

export function formatCompactRupiah(value: number): string {
  const safeValue = Number.isFinite(value) ? Math.round(value) : 0
  const prefix = safeValue < 0 ? '-' : ''
  const abs = Math.abs(safeValue)

  if (abs >= 1_000_000_000) {
    return `${prefix}Rp${formatTrimmedDecimal(abs / 1_000_000_000)} M`
  }
  if (abs >= 1_000_000) {
    return `${prefix}Rp${formatTrimmedDecimal(abs / 1_000_000)} Jt`
  }
  if (abs >= 1_000) {
    const thousands = abs >= 100_000 ? Math.round(abs / 1_000) : Math.round((abs / 1_000) * 10) / 10
    const formatted =
      abs >= 100_000 ? String(thousands) : formatTrimmedDecimal(thousands)
    return `${prefix}Rp${formatted} Rb`
  }
  return `${prefix}Rp${abs}`
}

export function formatShortLabelRupiah(value: number): string {
  const safeValue = Number.isFinite(value) ? Math.round(value) : 0
  const prefix = safeValue < 0 ? '-' : ''
  const abs = Math.abs(safeValue)

  if (abs >= 1_000_000_000) {
    return `${prefix}Rp${formatTrimmedDecimal(abs / 1_000_000_000)}m`
  }
  if (abs >= 1_000_000) {
    return `${prefix}Rp${formatTrimmedDecimal(abs / 1_000_000)}jt`
  }
  if (abs >= 1_000) {
    const thousands = abs >= 100_000 ? Math.round(abs / 1_000) : Math.round((abs / 1_000) * 10) / 10
    const formatted =
      abs >= 100_000 ? String(thousands) : formatTrimmedDecimal(thousands)
    return `${prefix}Rp${formatted}rb`
  }
  return `${prefix}Rp${abs}`
}

export function formatDateID(isoDate: string): string {
  if (!isoDate) return '-'
  const parts = isoDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const parsed = new Date(isoDate)
    return Number.isNaN(parsed.getTime()) ? isoDate : dateFormatter.format(parsed)
  }
  const [year, month, day] = parts
  const localDate = new Date(year, month - 1, day)
  return dateFormatter.format(localDate)
}

export function getTodayISO(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isInCurrentMonth(isoDate: string): boolean {
  if (!isoDate) return false
  const parts = isoDate.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false
  const now = new Date()
  return parts[0] === now.getFullYear() && parts[1] === now.getMonth() + 1
}

export function parseAmountInput(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  const parsed = Number.parseInt(digits, 10)
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatNumberInput(value: string | number): string {
  const amount = typeof value === 'number' ? Math.max(0, Math.round(value)) : parseAmountInput(value)
  if (amount === 0) return ''
  return numberFormatter.format(amount)
}

export function getCurrentMonthLabel(): string {
  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}
