import type { Backup, Expense, Settings } from '../types'
import { categoryMeta } from '../types'

function escapeCell(value: string | number | undefined): string {
  const text = value == null ? '' : String(value)
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function expensesToCsv(expenses: Expense[]): string {
  const header = [
    'Date',
    'Category',
    'Amount',
    'Odometer (km)',
    'Liters',
    'Price per liter',
    'Full tank',
    'Note',
  ]
  const rows = expenses.map((expense) => [
    expense.date,
    categoryMeta(expense.category).label,
    (expense.amountCents / 100).toFixed(2),
    expense.odometer ?? '',
    expense.liters ?? '',
    expense.pricePerLiterCents != null
      ? (expense.pricePerLiterCents / 100).toFixed(2)
      : '',
    expense.fullTank ? 'yes' : '',
    expense.note ?? '',
  ])
  const lines = [header, ...rows].map((row) => row.map(escapeCell).join(','))
  return `\uFEFF${lines.join('\r\n')}`
}

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export function downloadCsv(filename: string, expenses: Expense[]) {
  downloadFile(filename, expensesToCsv(expenses), 'text/csv;charset=utf-8')
}

export function makeBackup(settings: Settings, expenses: Expense[]): Backup {
  return {
    app: 'carspend',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    expenses,
  }
}

export function downloadBackup(settings: Settings, expenses: Expense[]) {
  const stamp = new Date().toISOString().slice(0, 10)
  downloadFile(
    `carspend-backup-${stamp}.json`,
    JSON.stringify(makeBackup(settings, expenses), null, 2),
    'application/json',
  )
}
