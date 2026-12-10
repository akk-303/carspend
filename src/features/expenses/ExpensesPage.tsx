import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ExpenseForm } from '../../components/ExpenseForm'
import {
  PlusIcon,
  PencilIcon,
  ReceiptIcon,
  SearchIcon,
  SparklesIcon,
  TrashIcon,
} from '../../components/icons'
import {
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  cn,
} from '../../components/ui'
import { useData } from '../../data/DataProvider'
import { monthKeysWithData, sumCents } from '../../lib/analytics'
import { formatDate, formatMonthKeyShort } from '../../lib/dates'
import { formatMoney } from '../../lib/money'
import type { Category, Expense } from '../../types'
import { CATEGORIES, categoryMeta } from '../../types'

export function ExpensesPage() {
  const {
    expenses,
    settings,
    addExpense,
    updateExpense,
    removeExpense,
    loadSample,
  } = useData()
  const [searchParams, setSearchParams] = useSearchParams()
  const newParam = searchParams.get('new') === '1'

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'all' | Category>('all')
  const [monthFilter, setMonthFilter] = useState<'all' | string>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)
  const showForm = formOpen || newParam

  const months = useMemo(() => monthKeysWithData(expenses), [expenses])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return expenses.filter((expense) => {
      if (categoryFilter !== 'all' && expense.category !== categoryFilter) {
        return false
      }
      if (monthFilter !== 'all' && !expense.date.startsWith(monthFilter)) {
        return false
      }
      if (!needle) return true
      const meta = categoryMeta(expense.category)
      const haystack = [
        expense.note ?? '',
        meta.label,
        expense.date,
        (expense.amountCents / 100).toFixed(2),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [expenses, query, categoryFilter, monthFilter])

  const filteredTotal = sumCents(filtered)
  const hasFilters =
    query.trim() !== '' || categoryFilter !== 'all' || monthFilter !== 'all'

  function openAdd() {
    setEditing(null)
    setFormOpen(true)
    if (!newParam) {
      const next = new URLSearchParams(searchParams)
      next.set('new', '1')
      setSearchParams(next, { replace: true })
    }
  }

  function openEdit(expense: Expense) {
    setEditing(expense)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
    if (newParam) {
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
  }

  async function handleDelete(expense: Expense) {
    const meta = categoryMeta(expense.category)
    if (
      window.confirm(
        `Delete this ${meta.label.toLowerCase()} expense of ${formatMoney(
          expense.amountCents,
          settings.currency,
        )}?`,
      )
    ) {
      await removeExpense(expense.id)
    }
  }

  function clearFilters() {
    setQuery('')
    setCategoryFilter('all')
    setMonthFilter('all')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Expenses
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {expenses.length} recorded ·{' '}
            {formatMoney(sumCents(expenses), settings.currency)} total
          </p>
        </div>
        <Button onClick={openAdd}>
          <PlusIcon className="h-4 w-4" />
          Add expense
        </Button>
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          icon={<ReceiptIcon className="h-6 w-6" />}
          title="No expenses yet"
          description="Add your first fill-up or service, or load a sample dataset to explore the app."
        >
          <Button onClick={openAdd}>
            <PlusIcon className="h-4 w-4" />
            Add expense
          </Button>
          <Button variant="subtle" onClick={() => void loadSample()}>
            <SparklesIcon className="h-4 w-4" />
            Load demo data
          </Button>
        </EmptyState>
      ) : (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 p-3 dark:border-zinc-800">
            <div className="relative min-w-[180px] flex-1">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search notes, category, amount…"
                className="pl-9"
              />
            </div>
            <Select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value as 'all' | Category)
              }
              className="w-auto min-w-[140px]"
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((meta) => (
                <option key={meta.key} value={meta.key}>
                  {meta.label}
                </option>
              ))}
            </Select>
            <Select
              value={monthFilter}
              onChange={(event) => setMonthFilter(event.target.value)}
              className="w-auto min-w-[140px]"
            >
              <option value="all">All time</option>
              {months.map((key) => (
                <option key={key} value={key}>
                  {formatMonthKeyShort(key)}
                </option>
              ))}
            </Select>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear
              </Button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                  <th className="px-4 py-3 text-right font-medium">Odometer</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((expense) => {
                  const meta = categoryMeta(expense.category)
                  const detail =
                    expense.category === 'fuel' && expense.liters != null
                      ? `${expense.liters.toLocaleString('en-US', {
                          maximumFractionDigits: 2,
                        })} L${
                          expense.fullTank ? ' · full tank' : ''
                        }`
                      : expense.note || '—'
                  return (
                    <tr
                      key={expense.id}
                      className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 dark:border-zinc-800/60 dark:hover:bg-zinc-800/30"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-zinc-500 dark:text-zinc-400">
                        {formatDate(expense.date)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-200">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: meta.color }}
                          />
                          {meta.label}
                        </span>
                      </td>
                      <td className="max-w-[260px] truncate px-4 py-3 text-zinc-500 dark:text-zinc-400">
                        {detail}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-zinc-500 dark:text-zinc-400">
                        {expense.odometer != null
                          ? `${expense.odometer.toLocaleString('en-US')} km`
                          : '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatMoney(expense.amountCents, settings.currency)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(expense)}
                            aria-label="Edit expense"
                            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(expense)}
                            aria-label="Delete expense"
                            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-500"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No expenses match your filters.
            </div>
          ) : (
            <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 text-sm dark:border-zinc-800">
              <span className="text-zinc-500 dark:text-zinc-400">
                Showing {filtered.length} of {expenses.length}
              </span>
              <span
                className={cn(
                  'font-medium text-zinc-700 dark:text-zinc-200',
                  hasFilters && 'text-emerald-600 dark:text-emerald-300',
                )}
              >
                {hasFilters ? 'Filtered total: ' : 'Total: '}
                {formatMoney(filteredTotal, settings.currency)}
              </span>
            </div>
          )}
        </Card>
      )}

      <Modal
        open={showForm}
        onClose={closeForm}
        title={editing ? 'Edit expense' : 'Add expense'}
        description={
          editing
            ? 'Update the details of this record.'
            : 'Log a fill-up, service, or any other car cost.'
        }
      >
        <ExpenseForm
          initial={editing ?? undefined}
          currency={settings.currency}
          onSubmit={async (input) => {
            if (editing) {
              await updateExpense(editing.id, input)
            } else {
              await addExpense(input)
            }
            closeForm()
          }}
          onCancel={closeForm}
        />
      </Modal>
    </div>
  )
}
