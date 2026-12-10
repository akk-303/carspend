import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  DatabaseIcon,
  DownloadIcon,
  MoonIcon,
  SunIcon,
  TrashIcon,
  UploadIcon,
} from '../../components/icons'
import { Button, Card, Field, Input } from '../../components/ui'
import { useData } from '../../data/DataProvider'
import { downloadBackup, downloadCsv } from '../../lib/csv'
import { useTheme } from '../../theme'
import type { Backup } from '../../types'
import { DEFAULT_SETTINGS } from '../../types'

export function SettingsPage() {
  const { expenses, settings, saveSettings, replaceAll } = useData()
  const { theme, setTheme } = useTheme()
  const fileInput = useRef<HTMLInputElement>(null)

  const [carName, setCarName] = useState(settings.carName)
  const [makeModel, setMakeModel] = useState(settings.makeModel)
  const [plate, setPlate] = useState(settings.plate)
  const [currency, setCurrency] = useState(settings.currency)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setCarName(settings.carName)
    setMakeModel(settings.makeModel)
    setPlate(settings.plate)
    setCurrency(settings.currency)
  }, [settings])

  function flash(message: string) {
    setStatus(message)
    setError(null)
    window.setTimeout(() => setStatus(null), 2600)
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    await saveSettings({
      ...settings,
      carName: carName.trim() || 'My Car',
      makeModel: makeModel.trim(),
      plate: plate.trim(),
      currency: currency.trim() || '$',
    })
    flash('Car details saved')
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setStatus(null)
    setError(null)
    try {
      const text = await file.text()
      const data = JSON.parse(text) as Partial<Backup>
      if (
        data.app !== 'carspend' ||
        !data.settings ||
        !Array.isArray(data.expenses)
      ) {
        throw new Error('This file is not a CarSpend backup.')
      }
      const valid = data.expenses.every(
        (expense) =>
          expense &&
          typeof expense.id === 'string' &&
          typeof expense.date === 'string' &&
          typeof expense.amountCents === 'number' &&
          typeof expense.category === 'string',
      )
      if (!valid) throw new Error('The backup data looks malformed.')
      if (
        !window.confirm(
          `Replace all current data with ${data.expenses.length} expenses from this backup? This cannot be undone.`,
        )
      ) {
        return
      }
      await replaceAll({ ...DEFAULT_SETTINGS, ...data.settings }, data.expenses)
      flash('Backup restored')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed')
    }
  }

  async function handleClear() {
    if (
      !window.confirm(
        'Delete all expenses? Your car settings will be kept. This cannot be undone.',
      )
    ) {
      return
    }
    await replaceAll(settings, [])
    flash('All expenses deleted')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Personalise your tracker and keep a safe copy of your data.
        </p>
      </div>

      {(status || error) && (
        <div
          className={
            error
              ? 'rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400'
              : 'rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-300'
          }
        >
          {error ?? status}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Your car
          </h2>
          <p className="mb-4 mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Shown across the app and in exports.
          </p>
          <form onSubmit={handleSave} className="space-y-3">
            <Field label="Name">
              <Input
                value={carName}
                maxLength={40}
                placeholder="My Car"
                onChange={(event) => setCarName(event.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Make / model">
                <Input
                  value={makeModel}
                  maxLength={40}
                  placeholder="e.g. Toyota Corolla"
                  onChange={(event) => setMakeModel(event.target.value)}
                />
              </Field>
              <Field label="Plate">
                <Input
                  value={plate}
                  maxLength={16}
                  placeholder="ABC 1234"
                  onChange={(event) => setPlate(event.target.value)}
                />
              </Field>
            </div>
            <Field label="Currency symbol" hint="Used to format every amount">
              <Input
                value={currency}
                maxLength={3}
                placeholder="$"
                onChange={(event) => setCurrency(event.target.value)}
                className="w-24"
              />
            </Field>
            <div className="pt-1">
              <Button type="submit">Save details</Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Appearance
            </h2>
            <p className="mb-4 mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Pick the theme you prefer.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={
                  theme === 'light'
                    ? 'flex items-center justify-center gap-2 rounded-xl border border-emerald-500/60 bg-emerald-500/10 px-3 py-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-300'
                    : 'flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }
              >
                <SunIcon className="h-4 w-4" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={
                  theme === 'dark'
                    ? 'flex items-center justify-center gap-2 rounded-xl border border-emerald-500/60 bg-emerald-500/10 px-3 py-2.5 text-sm font-medium text-emerald-300'
                    : 'flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-3 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }
              >
                <MoonIcon className="h-4 w-4" />
                Dark
              </button>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <DatabaseIcon className="h-4 w-4 text-emerald-500" />
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Local data
              </h2>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {expenses.length} expenses stored in this browser only. Clearing
              site data erases them — keep a backup.
            </p>
          </Card>
        </div>
      </div>

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Backup &amp; export
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          JSON keeps everything; CSV is great for spreadsheets.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="subtle"
            onClick={() => downloadBackup(settings, expenses)}
            disabled={expenses.length === 0}
          >
            <DownloadIcon className="h-4 w-4" />
            Export backup (JSON)
          </Button>
          <Button
            variant="subtle"
            onClick={() => downloadCsv('carspend-all.csv', expenses)}
            disabled={expenses.length === 0}
          >
            <DownloadIcon className="h-4 w-4" />
            Export expenses (CSV)
          </Button>
          <Button variant="subtle" onClick={() => fileInput.current?.click()}>
            <UploadIcon className="h-4 w-4" />
            Restore backup (JSON)
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            onChange={(event) => void handleImport(event)}
            className="hidden"
          />
        </div>
      </Card>

      <Card className="border-red-500/30 p-5">
        <h2 className="text-sm font-semibold text-red-600 dark:text-red-400">
          Danger zone
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          Remove every expense while keeping your car details. Consider
          exporting a backup first.
        </p>
        <div className="mt-4">
          <Button
            variant="danger"
            onClick={() => void handleClear()}
            disabled={expenses.length === 0}
          >
            <TrashIcon className="h-4 w-4" />
            Delete all expenses
          </Button>
        </div>
      </Card>
    </div>
  )
}
