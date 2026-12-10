import type { Expense, Settings } from '../types'
import { DEFAULT_SETTINGS } from '../types'
import { dbPromise } from './db'

function sortExpenses(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => {
    if (a.date === b.date) return b.createdAt - a.createdAt
    return a.date < b.date ? 1 : -1
  })
}

export async function getAllExpenses(): Promise<Expense[]> {
  const db = await dbPromise
  return sortExpenses(await db.getAll('expenses'))
}

export async function putExpense(expense: Expense): Promise<void> {
  const db = await dbPromise
  await db.put('expenses', expense)
}

export async function removeExpense(id: string): Promise<void> {
  const db = await dbPromise
  await db.delete('expenses', id)
}

export async function getSettings(): Promise<Settings> {
  const db = await dbPromise
  return (await db.get('settings', 'app')) ?? DEFAULT_SETTINGS
}

export async function putSettings(settings: Settings): Promise<void> {
  const db = await dbPromise
  await db.put('settings', settings)
}

export async function replaceAll(
  settings: Settings,
  expenses: Expense[],
): Promise<void> {
  const db = await dbPromise
  const tx = db.transaction(['expenses', 'settings'], 'readwrite')
  const store = tx.objectStore('expenses')
  await store.clear()
  await Promise.all(expenses.map((expense) => store.put(expense)))
  await tx.objectStore('settings').put(settings)
  await tx.done
}
