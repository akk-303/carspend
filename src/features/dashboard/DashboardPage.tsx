import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowUpRightIcon,
  CarIcon,
  PlusIcon,
  ReceiptIcon,
  SparklesIcon,
} from '../../components/icons'
import { Button, Card, EmptyState } from '../../components/ui'
import { useData } from '../../data/DataProvider'
import {
  filterByMonth,
  fuelPriceSeries,
  monthKeysWithData,
  monthlySeries,
  odometerRange,
  sumCents,
  totalsByCategory,
} from '../../lib/analytics'
import {
  currentMonthKey,
  formatDate,
  formatMonthKey,
} from '../../lib/dates'
import { formatMoney, formatMoneyShort } from '../../lib/money'
import { categoryMeta } from '../../types'
import { useTheme } from '../../theme'

const CURRENT_YEAR = String(new Date().getFullYear())

function Kpi({
  label,
  value,
  sub,
}: {
  label: string
  value: string
  sub?: string
}) {
  return (
    <Card className="p-4">
      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {value}
      </p>
      {sub && (
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{sub}</p>
      )}
    </Card>
  )
}

function ChartCard({
  title,
  subtitle,
  children,
  action,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {subtitle}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </Card>
  )
}

export function DashboardPage() {
  const { expenses, settings, loading, loadSample } = useData()
  const { theme } = useTheme()
  const currency = settings.currency
  const isDark = theme === 'dark'

  const thisMonthKey = currentMonthKey()
  const thisMonth = useMemo(
    () => filterByMonth(expenses, thisMonthKey),
    [expenses, thisMonthKey],
  )

  const totalAll = sumCents(expenses)
  const monthCount = monthKeysWithData(expenses).length
  const averagePerMonth = monthCount > 0 ? totalAll / monthCount : 0
  const yearPrefix = CURRENT_YEAR
  const ytdCents = expenses
    .filter((expense) => expense.date.startsWith(yearPrefix))
    .reduce((total, expense) => total + expense.amountCents, 0)
  const distance = odometerRange(expenses)

  const monthlyData = useMemo(
    () =>
      monthlySeries(expenses, 6).map((point) => ({
        label: point.label,
        value: point.cents / 100,
      })),
    [expenses],
  )

  const categorySource = thisMonth.length > 0 ? thisMonth : expenses
  const categoryTotals = totalsByCategory(categorySource)
  const categoryData = categoryTotals.map((entry) => ({
    name: entry.label,
    value: entry.cents,
    color: entry.color,
  }))

  const fuelData = useMemo(() => fuelPriceSeries(expenses), [expenses])
  const recent = expenses.slice(0, 5)

  const axisColor = isDark ? '#71717a' : '#a1a1aa'
  const gridColor = isDark ? '#27272a' : '#e4e4e7'
  const tooltipStyle: CSSProperties = {
    background: isDark ? '#18181b' : '#ffffff',
    border: `1px solid ${isDark ? '#27272a' : '#e4e4e7'}`,
    borderRadius: 12,
    fontSize: 12,
    color: isDark ? '#e4e4e7' : '#18181b',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-zinc-500">
        Loading your data…
      </div>
    )
  }

  if (expenses.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            A clear view of what your car really costs.
          </p>
        </div>
        <EmptyState
          icon={<CarIcon className="h-6 w-6" />}
          title="Your garage is empty"
          description="Log your first expense to unlock totals, charts, and monthly reports — or load demo data to take a tour."
        >
          <Link to="/expenses?new=1">
            <Button>
              <PlusIcon className="h-4 w-4" />
              Add expense
            </Button>
          </Link>
          <Button variant="subtle" onClick={() => void loadSample()}>
            <SparklesIcon className="h-4 w-4" />
            Load demo data
          </Button>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {formatMonthKey(thisMonthKey)} · {expenses.length} records
          </p>
        </div>
        <Link to="/expenses?new=1">
          <Button>
            <PlusIcon className="h-4 w-4" />
            Add expense
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="This month"
          value={formatMoney(sumCents(thisMonth), currency)}
          sub={`${thisMonth.length} records`}
        />
        <Kpi
          label="Year to date"
          value={formatMoney(ytdCents, currency)}
          sub={`${yearPrefix}`}
        />
        <Kpi
          label="Avg / month"
          value={formatMoney(Math.round(averagePerMonth), currency)}
          sub={monthCount > 0 ? `across ${monthCount} months` : 'no data'}
        />
        <Kpi
          label="Distance tracked"
          value={distance ? `${distance.km.toLocaleString('en-US')} km` : '—'}
          sub={distance ? 'from odometer readings' : 'add odometer values'}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard title="Monthly spend" subtitle="Last 6 months">
            <ResponsiveContainer width="100%" height={248}>
              <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(value) => formatMoneyShort(Number(value) * 100, currency)}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }}
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    formatMoney(Number(value) * 100, currency),
                    'Spent',
                  ]}
                />
                <Bar dataKey="value" fill="#34d399" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="lg:col-span-2">
          <ChartCard
            title="Spending by category"
            subtitle={thisMonth.length > 0 ? 'This month' : 'All time'}
          >
            {categoryData.length === 0 ? (
              <div className="flex h-[248px] items-center justify-center text-sm text-zinc-500">
                No data yet.
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={54}
                      outerRadius={82}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {categoryData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value) => formatMoney(Number(value), currency)}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <ul className="mt-2 space-y-1.5">
                  {categoryTotals.slice(0, 4).map((entry) => (
                    <li
                      key={entry.category}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        {entry.label}
                      </span>
                      <span className="font-medium text-zinc-700 dark:text-zinc-200">
                        {formatMoney(entry.cents, currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </ChartCard>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ChartCard
            title="Fuel price trend"
            subtitle={`${currency} per liter at each fill-up`}
          >
            {fuelData.length < 2 ? (
              <div className="flex h-[200px] items-center justify-center px-6 text-center text-sm text-zinc-500">
                Add at least two fuel entries with a price per liter to see the
                trend.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={fuelData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: axisColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={20}
                  />
                  <YAxis
                    tickFormatter={(value) => `${currency}${Number(value).toFixed(2)}`}
                    tick={{ fill: axisColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={52}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [
                      `${currency}${Number(value).toFixed(2)}`,
                      'per liter',
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke="#34d399"
                    strokeWidth={2}
                    dot={{ r: 2, fill: '#34d399' }}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </div>

        <div className="lg:col-span-2">
          <Card className="flex h-full flex-col p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Recent activity
              </h2>
              <Link
                to="/expenses"
                className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:underline dark:text-emerald-400"
              >
                View all
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ul className="flex-1 divide-y divide-zinc-100 dark:divide-zinc-800/70">
              {recent.map((expense) => {
                const meta = categoryMeta(expense.category)
                return (
                  <li
                    key={expense.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
                          {meta.label}
                          {expense.note ? ` · ${expense.note}` : ''}
                        </p>
                        <p className="text-xs text-zinc-400 dark:text-zinc-500">
                          {formatDate(expense.date)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                      {formatMoney(expense.amountCents, currency)}
                    </span>
                  </li>
                )
              })}
            </ul>
            <Link
              to="/reports"
              className="mt-3 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              <ReceiptIcon className="h-3.5 w-3.5" />
              Open monthly reports
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
