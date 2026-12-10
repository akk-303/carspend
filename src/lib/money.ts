export function parseAmountToCents(input: string): number | null {
  const cleaned = input.replace(/[^0-9.]/g, '')
  if (!cleaned) return null
  const value = Number(cleaned)
  if (!Number.isFinite(value)) return null
  return Math.round(value * 100)
}

export function centsToInput(cents: number | null | undefined): string {
  if (cents == null) return ''
  return (cents / 100).toFixed(2)
}

export function formatMoney(cents: number, currency = '$'): string {
  const value = (cents || 0) / 100
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${currency}${formatted}`
}

export function formatMoneyShort(cents: number, currency = '$'): string {
  const value = (cents || 0) / 100
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `${sign}${currency}${(abs / 1_000_000).toFixed(1)}M`
  if (abs >= 10_000) return `${sign}${currency}${(abs / 1000).toFixed(1)}k`
  return formatMoney(cents, currency)
}

export function formatNumber(value: number, digits = 1): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: digits })
}
