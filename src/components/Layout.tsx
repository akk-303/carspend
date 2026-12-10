import { Suspense } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useData } from '../data/DataProvider'
import { useTheme } from '../theme'
import {
  CarIcon,
  ChartPieIcon,
  GaugeIcon,
  MoonIcon,
  PlusIcon,
  ReceiptIcon,
  SettingsIcon,
  SunIcon,
} from './icons'
import { Button, cn } from './ui'

const NAV = [
  { to: '/', label: 'Dashboard', icon: GaugeIcon, end: true },
  { to: '/expenses', label: 'Expenses', icon: ReceiptIcon, end: false },
  { to: '/reports', label: 'Reports', icon: ChartPieIcon, end: false },
  { to: '/settings', label: 'Settings', icon: SettingsIcon, end: false },
]

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
        <CarIcon className="h-5 w-5" />
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        CarSpend
      </span>
    </Link>
  )
}

function NavLinks({ orientation }: { orientation: 'vertical' | 'horizontal' }) {
  return (
    <nav
      className={cn(
        'flex gap-1',
        orientation === 'vertical'
          ? 'flex-col'
          : 'overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
      )}
    >
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
              orientation === 'horizontal' && 'shrink-0',
              isActive
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-200',
            )
          }
        >
          <Icon className="h-[18px] w-[18px]" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

export function Layout() {
  const { settings } = useData()
  const { theme, toggle } = useTheme()

  const carLabel = settings.makeModel
    ? `${settings.carName} · ${settings.makeModel}`
    : settings.carName

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-[#0a0a0b]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-zinc-200 px-4 py-5 dark:border-zinc-800/80 lg:flex">
        <div className="px-2">
          <Brand />
        </div>
        <div className="mt-8 flex-1">
          <NavLinks orientation="vertical" />
        </div>
        <div className="rounded-xl border border-zinc-200 px-3 py-3 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <CarIcon className="h-4 w-4 shrink-0 text-emerald-500" />
            <span className="truncate font-medium text-zinc-700 dark:text-zinc-200">
              {carLabel}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
            Stored on this device only.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-zinc-200 bg-zinc-50/85 backdrop-blur dark:border-zinc-800/80 dark:bg-[#0a0a0b]/85">
          <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-8">
            <div className="lg:hidden">
              <Brand />
            </div>
            <div className="hidden items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 lg:flex">
              <CarIcon className="h-4 w-4 text-emerald-500" />
              {carLabel}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggle}
                aria-label="Toggle theme"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {theme === 'dark' ? (
                  <SunIcon className="h-[18px] w-[18px]" />
                ) : (
                  <MoonIcon className="h-[18px] w-[18px]" />
                )}
              </button>
              <Link to="/expenses?new=1">
                <Button size="sm" className="h-9 px-3.5">
                  <PlusIcon className="h-4 w-4" />
                  Add expense
                </Button>
              </Link>
            </div>
          </div>
          <div className="border-t border-zinc-200 px-3 py-1.5 dark:border-zinc-800/80 lg:hidden">
            <NavLinks orientation="horizontal" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <Suspense
            fallback={
              <div className="flex h-64 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
                Loading…
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>

        <footer className="border-t border-zinc-200 px-4 py-4 text-center text-xs text-zinc-400 dark:border-zinc-800/80 dark:text-zinc-600 lg:px-8">
          CarSpend · Your data never leaves this browser. Export a backup from
          Settings.
        </footer>
      </div>
    </div>
  )
}
