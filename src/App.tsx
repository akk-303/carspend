import { lazy } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DataProvider } from './data/DataProvider'
import { ThemeProvider } from './theme'

const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '')

const DashboardPage = lazy(() =>
  import('./features/dashboard/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
)
const ExpensesPage = lazy(() =>
  import('./features/expenses/ExpensesPage').then((module) => ({
    default: module.ExpensesPage,
  })),
)
const ReportsPage = lazy(() =>
  import('./features/reports/ReportsPage').then((module) => ({
    default: module.ReportsPage,
  })),
)
const SettingsPage = lazy(() =>
  import('./features/settings/SettingsPage').then((module) => ({
    default: module.SettingsPage,
  })),
)

function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <BrowserRouter basename={BASENAME}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<DashboardPage />} />
              <Route path="expenses" element={<ExpensesPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </DataProvider>
    </ThemeProvider>
  )
}

export default App
