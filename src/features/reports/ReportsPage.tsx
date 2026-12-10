import { useMemo, useState } from 'react'
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  ChartPieIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
} from '../../components/icons'
import { Button, Card, EmptyState, Select } from '../../components/ui'
import { useData } from '../../data/DataProvider'
import {
  filterByMonth,
  monthKeysWithData,
  sumCents,
  totalsByCategory,
} from '../../lib/analytics'
import { downloadCsv } from '../../lib/csv'
import {
  currentMonthKey,
  formatMonthKey,
  shiftMonthKey,
} from '../../lib/dates'
import { formatMoney } from '../../lib/money'

export function ReportsPage() {
  const { expenses, settings } = useData()
  const currency = settings.currency

  const months = useMemo(() => monthKeysWithData(expenses), [expenses])
  const [selected, setSelected] = useState<string | null>(null)
  const activeMonth = selected ?? months[0] ?? currentMonthKey()

  const monthOptions = useMemo(() => {
    const set = new Set(months)
    set.add(activeMonth)
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [months, activeMonth])

  const monthExpenses = useMemo(
    () => filterByMonth(expenses, activeMonth),
    [expenses, activeMonth],
  )
  const total = sumCents(monthExpenses)

  const previousMonth = shiftMonthKey(activeMonth, -1)
  const previousTotal = useMemo(
    () => sumCents(filterByMonth(expenses, previousMonth)),
    [expenses, previousMonth],
  )
  const delta = total - previousTotal
  const percent = previousTotal > 0 ? delta / previousTotal : null

  const categoryTotals = totalsByCategory(monthExpenses)
  const canGoNext = activeMonth < currentMonthKey()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Reports
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Break down any month and compare it to the one before.
          </p>
        </div>
        <Button
          variant="subtle"
          onClick={() => downloadCsv('carspend-all.csv', expenses)}
          disabled={expenses.length === 0}
        >
          <DownloadIcon className="h-4 w-4" />
          Export all (CSV)
        </Button>
      </div>

      {expenses.length === 0 ? (
        <EmptyState
          icon={<ChartPieIcon className="h-6 w-6" />}
          title="Nothing to report yet"
          description="Once you add expenses, monthly breakdowns and comparisons appear here."
        />
      ) : (
        <>
          <Card className="flex flex-wrap items-center justify-between gap-3 p-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setSelected(shiftMonthKey(activeMonth, -1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              <Select
                value={activeMonth}
                onChange={(event) => setSelected(event.target.value)}
                className="w-auto min-w-[170px]"
              >
                {monthOptions.map((key) => (
                  <option key={key} value={key}>
                    {formatMonthKey(key)}
                  </option>
                ))}
              </Select>
              <button
                type="button"
                aria-label="Next month"
                disabled={!canGoNext}
                onClick={() => setSelected(shiftMonthKey(activeMonth, 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 disabled:pointer-events-none disabled:opacity-40 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>
            <Button
              variant="subtle"
              size="sm"
              onClick={() => downloadCsv(`carspend-${activeMonth}.csv`, monthExpenses)}
              disabled={monthExpenses.length === 0}
            >
              <DownloadIcon className="h-4 w-4" />
              Export month
            </Button>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Total spent · {formatMonthKey(activeMonth)}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {formatMoney(total, currency)}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">
                  {monthExpenses.length} records
                </span>
                {previousTotal > 0 && percent != null ? (
                  <span
                    className={
                      delta > 0
                        ? 'inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-600 dark:text-red-400'
                        : 'inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400'
                    }
                  >
                    {delta > 0 ? (
                      <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRightIcon className="h-3.5 w-3.5" />
                    )}
                    {Math.abs(percent * 100).toFixed(0)}% vs{' '}
                    {formatMonthKey(previousMonth)}
                  </span>
                ) : (
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">
                    No previous month to compare
                  </span>
                )}
              </div>
            </Card>

            <Card className="p-5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                Previous month
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {formatMoney(previousTotal, currency)}
              </p>
              <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                {formatMonthKey(previousMonth)}
              </p>
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="mb-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              By category
            </h2>
            <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
              {formatMonthKey(activeMonth)}
            </p>

            {categoryTotals.length === 0 ? (
              <div className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                No expenses recorded in this month.
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {categoryTotals.map((entry) => (
                  <div key={entry.category} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-200">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        {entry.label}
                        <span className="text-xs font-normal text-zinc-400 dark:text-zinc-500">
                          {entry.count}×
                        </span>
                      </span>
                      <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatMoney(entry.cents, currency)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(entry.share * 100, 2)}%`,
                            backgroundColor: entry.color,
                          }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs text-zinc-400 dark:text-zinc-500">
                        {(entry.share * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
