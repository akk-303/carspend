import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Expense, Settings } from '../types'
import { DEFAULT_SETTINGS } from '../types'
import * as repo from '../db/repo'
import { newId } from '../lib/id'
import { makeSampleExpenses } from './sample'

export type ExpenseInput = Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>

interface DataContextValue {
  expenses: Expense[]
  settings: Settings
  loading: boolean
  error: string | null
  addExpense: (input: ExpenseInput) => Promise<void>
  updateExpense: (id: string, input: ExpenseInput) => Promise<void>
  removeExpense: (id: string) => Promise<void>
  saveSettings: (settings: Settings) => Promise<void>
  replaceAll: (settings: Settings, expenses: Expense[]) => Promise<void>
  loadSample: () => Promise<void>
}

const DataContext = createContext<DataContextValue | null>(null)

function sortExpenses(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => {
    if (a.date === b.date) return b.createdAt - a.createdAt
    return a.date < b.date ? 1 : -1
  })
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const [savedExpenses, savedSettings] = await Promise.all([
          repo.getAllExpenses(),
          repo.getSettings(),
        ])
        if (!active) return
        setExpenses(savedExpenses)
        setSettings(savedSettings)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Failed to load data')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const addExpense = useCallback(async (input: ExpenseInput) => {
    const now = Date.now()
    const expense: Expense = {
      ...input,
      id: newId(),
      createdAt: now,
      updatedAt: now,
    }
    await repo.putExpense(expense)
    setExpenses((current) => sortExpenses([expense, ...current]))
  }, [])

  const updateExpense = useCallback(
    async (id: string, input: ExpenseInput) => {
      const existing = expenses.find((expense) => expense.id === id)
      if (!existing) return
      const updated: Expense = { ...existing, ...input, updatedAt: Date.now() }
      await repo.putExpense(updated)
      setExpenses((current) =>
        sortExpenses(
          current.map((expense) => (expense.id === id ? updated : expense)),
        ),
      )
    },
    [expenses],
  )

  const removeExpense = useCallback(async (id: string) => {
    await repo.removeExpense(id)
    setExpenses((current) => current.filter((expense) => expense.id !== id))
  }, [])

  const saveSettings = useCallback(async (next: Settings) => {
    await repo.putSettings(next)
    setSettings(next)
  }, [])

  const replaceAll = useCallback(
    async (nextSettings: Settings, nextExpenses: Expense[]) => {
      await repo.replaceAll(nextSettings, nextExpenses)
      setSettings(nextSettings)
      setExpenses(sortExpenses(nextExpenses))
    },
    [],
  )

  const loadSample = useCallback(async () => {
    const sample = makeSampleExpenses()
    const merged = sortExpenses([...sample, ...expenses])
    await repo.replaceAll(settings, merged)
    setExpenses(merged)
  }, [expenses, settings])

  const value = useMemo<DataContextValue>(
    () => ({
      expenses,
      settings,
      loading,
      error,
      addExpense,
      updateExpense,
      removeExpense,
      saveSettings,
      replaceAll,
      loadSample,
    }),
    [
      expenses,
      settings,
      loading,
      error,
      addExpense,
      updateExpense,
      removeExpense,
      saveSettings,
      replaceAll,
      loadSample,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used within DataProvider')
  return context
}
