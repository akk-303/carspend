export const CATEGORIES = [
  { key: 'fuel', label: 'Fuel', color: '#34d399' },
  { key: 'service', label: 'Service', color: '#60a5fa' },
  { key: 'repairs', label: 'Repairs', color: '#f87171' },
  { key: 'insurance', label: 'Insurance', color: '#a78bfa' },
  { key: 'registration', label: 'Registration', color: '#fbbf24' },
  { key: 'tires', label: 'Tires', color: '#22d3ee' },
  { key: 'tolls', label: 'Tolls', color: '#fb923c' },
  { key: 'parking', label: 'Parking', color: '#e879f9' },
] as const

export type Category = (typeof CATEGORIES)[number]['key']

export function categoryMeta(category: Category) {
  return CATEGORIES.find((c) => c.key === category) ?? CATEGORIES[0]
}

export interface Expense {
  id: string
  /** ISO date, yyyy-MM-dd */
  date: string
  category: Category
  /** Total amount in cents (integer). */
  amountCents: number
  /** Odometer reading in km, if known. */
  odometer?: number
  note?: string
  /** Fuel only: volume in liters. */
  liters?: number
  /** Fuel only: price per liter in cents. */
  pricePerLiterCents?: number
  /** Fuel only: whether the tank was filled to full. */
  fullTank?: boolean
  createdAt: number
  updatedAt: number
}

export interface Settings {
  id: 'app'
  currency: string
  carName: string
  makeModel: string
  plate: string
  monthlyBudgetCents?: number
}

export interface Backup {
  app: 'carspend'
  version: 1
  exportedAt: string
  settings: Settings
  expenses: Expense[]
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  currency: '$',
  carName: 'My Car',
  makeModel: '',
  plate: '',
}
