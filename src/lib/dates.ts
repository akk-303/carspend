import { format, parseISO } from 'date-fns'

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function monthKeyOf(iso: string): string {
  return iso.slice(0, 7)
}

export function currentMonthKey(): string {
  return format(new Date(), 'yyyy-MM')
}

export function shiftMonthKey(key: string, delta: number): string {
  const [year, month] = key.split('-').map(Number)
  return format(new Date(year, month - 1 + delta, 1), 'yyyy-MM')
}

export function formatMonthKey(key: string): string {
  return format(parseISO(`${key}-01`), 'MMMM yyyy')
}

export function formatMonthKeyShort(key: string): string {
  return format(parseISO(`${key}-01`), 'MMM yyyy')
}

export function formatDate(iso: string): string {
  return format(parseISO(iso), 'd MMM yyyy')
}

export function formatDateShort(iso: string): string {
  return format(parseISO(iso), 'dd MMM')
}

export function lastMonthKeys(count: number): string[] {
  const keys: string[] = []
  let cursor = currentMonthKey()
  for (let i = 0; i < count; i++) {
    keys.unshift(cursor)
    cursor = shiftMonthKey(cursor, -1)
  }
  return keys
}
