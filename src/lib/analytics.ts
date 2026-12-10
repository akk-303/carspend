import type { Category, Expense } from '../types'
import { CATEGORIES } from '../types'
import { formatDateShort, lastMonthKeys, monthKeyOf } from './dates'

export function sumCents(expenses: Expense[]): number {
  return expenses.reduce((total, expense) => total + expense.amountCents, 0)
}

export function filterByMonth(expenses: Expense[], monthKey: string): Expense[] {
  return expenses.filter((expense) => monthKeyOf(expense.date) === monthKey)
}

export interface CategoryTotal {
  category: Category
  label: string
  color: string
  cents: number
  count: number
  share: number
}

export function totalsByCategory(expenses: Expense[]): CategoryTotal[] {
  const total = sumCents(expenses)
  const map = new Map<Category, { cents: number; count: number }>()
  for (const expense of expenses) {
    const entry = map.get(expense.category) ?? { cents: 0, count: 0 }
    entry.cents += expense.amountCents
    entry.count += 1
    map.set(expense.category, entry)
  }
  return CATEGORIES.map((meta) => {
    const entry = map.get(meta.key) ?? { cents: 0, count: 0 }
    return {
      category: meta.key,
      label: meta.label,
      color: meta.color,
      cents: entry.cents,
      count: entry.count,
      share: total > 0 ? entry.cents / total : 0,
    }
  })
    .filter((entry) => entry.cents > 0)
    .sort((a, b) => b.cents - a.cents)
}

export interface MonthPoint {
  key: string
  label: string
  cents: number
  count: number
}

export function monthlySeries(
  expenses: Expense[],
  monthsBack: number,
): MonthPoint[] {
  const keys = lastMonthKeys(monthsBack)
  const totals = new Map<string, { cents: number; count: number }>()
  for (const expense of expenses) {
    const key = monthKeyOf(expense.date)
    const entry = totals.get(key) ?? { cents: 0, count: 0 }
    entry.cents += expense.amountCents
    entry.count += 1
    totals.set(key, entry)
  }
  return keys.map((key) => {
    const entry = totals.get(key) ?? { cents: 0, count: 0 }
    const month = Number(key.slice(5, 7))
    const label = new Date(Number(key.slice(0, 4)), month - 1, 1).toLocaleString(
      'en-US',
      { month: 'short' },
    )
    return { key, label, cents: entry.cents, count: entry.count }
  })
}

export interface FuelPoint {
  date: string
  label: string
  price: number
}

export function fuelPriceSeries(expenses: Expense[]): FuelPoint[] {
  return expenses
    .filter(
      (expense) =>
        expense.category === 'fuel' && expense.pricePerLiterCents != null,
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((expense) => ({
      date: expense.date,
      label: formatDateShort(expense.date),
      price: (expense.pricePerLiterCents as number) / 100,
    }))
}

export function monthKeysWithData(expenses: Expense[]): string[] {
  const keys = new Set<string>()
  for (const expense of expenses) keys.add(monthKeyOf(expense.date))
  return Array.from(keys).sort((a, b) => b.localeCompare(a))
}

export function odometerRange(
  expenses: Expense[],
): { min: number; max: number; km: number } | null {
  const readings = expenses
    .map((expense) => expense.odometer)
    .filter((value): value is number => typeof value === 'number')
  if (readings.length < 2) return null
  const min = Math.min(...readings)
  const max = Math.max(...readings)
  return { min, max, km: max - min }
}
