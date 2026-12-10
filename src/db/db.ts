import { openDB, type DBSchema } from 'idb'
import type { Expense, Settings } from '../types'

interface CarSpendDB extends DBSchema {
  expenses: {
    key: string
    value: Expense
    indexes: { 'by-date': string; 'by-category': string }
  }
  settings: {
    key: string
    value: Settings
  }
}

export const dbPromise = openDB<CarSpendDB>('carspend', 1, {
  upgrade(db) {
    const expenses = db.createObjectStore('expenses', { keyPath: 'id' })
    expenses.createIndex('by-date', 'date')
    expenses.createIndex('by-category', 'category')
    db.createObjectStore('settings', { keyPath: 'id' })
  },
})
