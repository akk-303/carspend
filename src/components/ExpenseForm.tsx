import { useState, type FormEvent } from 'react'
import type { ExpenseInput } from '../data/DataProvider'
import { formatMoney, parseAmountToCents, centsToInput } from '../lib/money'
import { todayISO } from '../lib/dates'
import type { Category, Expense } from '../types'
import { CATEGORIES } from '../types'
import { Button, Field, Input, Select } from './ui'

interface ExpenseFormProps {
  initial?: Expense
  currency: string
  onSubmit: (input: ExpenseInput) => void | Promise<void>
  onCancel: () => void
}

export function ExpenseForm({
  initial,
  currency,
  onSubmit,
  onCancel,
}: ExpenseFormProps) {
  const [date, setDate] = useState(initial?.date ?? todayISO())
  const [category, setCategory] = useState<Category>(
    initial?.category ?? 'fuel',
  )
  const [amount, setAmount] = useState(centsToInput(initial?.amountCents))
  const [odometer, setOdometer] = useState(
    initial?.odometer != null ? String(initial.odometer) : '',
  )
  const [liters, setLiters] = useState(
    initial?.liters != null ? String(initial.liters) : '',
  )
  const [pricePerLiter, setPricePerLiter] = useState(
    centsToInput(initial?.pricePerLiterCents),
  )
  const [fullTank, setFullTank] = useState(Boolean(initial?.fullTank))
  const [note, setNote] = useState(initial?.note ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const isFuel = category === 'fuel'

  const litersNumber = Number(liters)
  const priceCents = parseAmountToCents(pricePerLiter)
  const computedFuelCents =
    Number.isFinite(litersNumber) &&
    litersNumber > 0 &&
    priceCents != null &&
    priceCents > 0
      ? Math.round(litersNumber * priceCents)
      : 0

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (!date) {
      setError('Pick a date.')
      return
    }

    let amountCents: number | null = null
    let parsedLiters: number | undefined
    let parsedPriceCents: number | undefined

    if (isFuel) {
      parsedLiters = litersNumber
      parsedPriceCents = priceCents ?? undefined
      if (
        !Number.isFinite(parsedLiters) ||
        parsedLiters <= 0 ||
        parsedPriceCents == null ||
        parsedPriceCents <= 0
      ) {
        setError('Enter the liters and the price per liter.')
        return
      }
      amountCents = Math.round(parsedLiters * parsedPriceCents)
    } else {
      amountCents = parseAmountToCents(amount)
      if (amountCents == null || amountCents <= 0) {
        setError('Enter an amount greater than zero.')
        return
      }
    }

    let odometerValue: number | undefined
    if (odometer.trim() !== '') {
      odometerValue = Number(odometer)
      if (!Number.isFinite(odometerValue) || odometerValue < 0) {
        setError('Odometer must be a positive number.')
        return
      }
    }

    const input: ExpenseInput = {
      date,
      category,
      amountCents,
      odometer: odometerValue,
      note: note.trim() || undefined,
      liters: isFuel ? parsedLiters : undefined,
      pricePerLiterCents: isFuel ? parsedPriceCents : undefined,
      fullTank: isFuel ? fullTank : undefined,
    }

    setSaving(true)
    try {
      await onSubmit(input)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date">
          <Input
            type="date"
            value={date}
            max={todayISO()}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </Field>
        <Field label="Category">
          <Select
            value={category}
            onChange={(event) => setCategory(event.target.value as Category)}
          >
            {CATEGORIES.map((meta) => (
              <option key={meta.key} value={meta.key}>
                {meta.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {isFuel ? (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Liters">
              <Input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={liters}
                onChange={(event) => setLiters(event.target.value)}
              />
            </Field>
            <Field label={`Price / liter (${currency})`}>
              <Input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={pricePerLiter}
                onChange={(event) => setPricePerLiter(event.target.value)}
              />
            </Field>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={fullTank}
                onChange={(event) => setFullTank(event.target.checked)}
                className="h-4 w-4 rounded border-zinc-300"
              />
              Filled to full
            </label>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              Total{' '}
              <span className="font-semibold text-emerald-600 dark:text-emerald-300">
                {formatMoney(computedFuelCents, currency)}
              </span>
            </span>
          </div>
        </div>
      ) : (
        <Field label={`Amount (${currency})`}>
          <Input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </Field>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Odometer (km)" hint="Optional, in kilometres">
          <Input
            type="number"
            inputMode="numeric"
            step="1"
            min="0"
            placeholder="e.g. 43480"
            value={odometer}
            onChange={(event) => setOdometer(event.target.value)}
          />
        </Field>
        <Field label="Note" hint="Optional">
          <Input
            type="text"
            maxLength={120}
            placeholder="e.g. Shell station"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
      </div>

      {error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add expense'}
        </Button>
      </div>
    </form>
  )
}
