import { format, subMonths } from 'date-fns'
import type { Category, Expense } from '../types'
import { newId } from '../lib/id'

interface SampleRow {
  monthsAgo: number
  day: number
  category: Category
  amount: number
  odometer?: number
  liters?: number
  price?: number
  fullTank?: boolean
  note?: string
}

const ROWS: SampleRow[] = [
  { monthsAgo: 3, day: 5, category: 'fuel', amount: 52.4, odometer: 40910, liters: 40, price: 1.31, fullTank: true, note: 'Shell station' },
  { monthsAgo: 3, day: 18, category: 'service', amount: 120, odometer: 40950, note: 'Oil change + filter' },
  { monthsAgo: 2, day: 3, category: 'fuel', amount: 48.9, odometer: 41320, liters: 37.6, price: 1.3, fullTank: true },
  { monthsAgo: 2, day: 9, category: 'parking', amount: 6.5, note: 'Downtown garage' },
  { monthsAgo: 2, day: 20, category: 'fuel', amount: 55.1, odometer: 41780, liters: 42.4, price: 1.3, fullTank: true },
  { monthsAgo: 2, day: 25, category: 'insurance', amount: 480, note: '6-month premium' },
  { monthsAgo: 1, day: 4, category: 'fuel', amount: 51.3, odometer: 42190, liters: 39.4, price: 1.302, fullTank: true },
  { monthsAgo: 1, day: 12, category: 'tolls', amount: 14.2, note: 'Highway toll' },
  { monthsAgo: 1, day: 16, category: 'repairs', amount: 210, odometer: 42420, note: 'Front brake pads' },
  { monthsAgo: 1, day: 27, category: 'fuel', amount: 49.8, odometer: 42600, liters: 38.2, price: 1.303, fullTank: true },
  { monthsAgo: 0, day: 2, category: 'fuel', amount: 53.2, odometer: 43010, liters: 40.7, price: 1.307, fullTank: true },
  { monthsAgo: 0, day: 4, category: 'tires', amount: 340, odometer: 43120, note: 'Two front tires' },
  { monthsAgo: 0, day: 6, category: 'fuel', amount: 50.6, odometer: 43480, liters: 38.6, price: 1.311, fullTank: true },
  { monthsAgo: 0, day: 8, category: 'parking', amount: 8, note: 'Airport parking' },
  { monthsAgo: 0, day: 9, category: 'tolls', amount: 9.5 },
]

function isoFor(monthsAgo: number, day: number): string {
  const base = subMonths(new Date(), monthsAgo)
  const year = base.getFullYear()
  const monthIndex = base.getMonth()
  const lastDay = new Date(year, monthIndex + 1, 0).getDate()
  const ceiling = monthsAgo === 0 ? new Date().getDate() : lastDay
  const safeDay = Math.min(day, ceiling)
  return format(new Date(year, monthIndex, safeDay), 'yyyy-MM-dd')
}

export function makeSampleExpenses(): Expense[] {
  const now = Date.now()
  return ROWS.map((row, index) => ({
    id: newId(),
    date: isoFor(row.monthsAgo, row.day),
    category: row.category,
    amountCents: Math.round(row.amount * 100),
    odometer: row.odometer,
    liters: row.liters,
    pricePerLiterCents:
      row.price != null ? Math.round(row.price * 100) : undefined,
    fullTank: row.fullTank,
    note: row.note,
    createdAt: now - index,
    updatedAt: now - index,
  }))
}
