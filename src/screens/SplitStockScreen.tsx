import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  useToast,
} from '@/components/shared'
import { Button } from '@/components/ui/button'
import { db } from '@/db/database'
import { useStock } from '@/hooks/useStock'

type SplitMode = 'weight' | 'packs'

function packLabelToGrams(packLabel?: string): number | null {
  if (!packLabel) return null
  const normalized = packLabel.trim().toLowerCase().replace(/\s+/g, '')
  const match = normalized.match(/^(\d+(?:\.\d+)?)(kg|g|gm|gms)?$/)
  if (!match) return null

  const value = Number(match[1])
  const unit = match[2] ?? 'none'
  if (unit === 'none') return null
  if (unit === 'kg') return value * 1000
  return value
}

function gramsToPackLabel(grams: number): string {
  if (grams >= 1000 && grams % 1000 === 0) {
    return `${grams / 1000}kg`
  }
  return `${grams}gms`
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)
}

export function SplitStockScreen() {
  const { entryId } = useParams<{ entryId: string }>()
  const { splitStockEntry } = useStock()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const data = useLiveQuery(async () => {
    if (!entryId) return null
    const entry = await db.stockEntries.get(entryId)
    if (!entry || entry._deleted) return null
    const item = await db.items.get(entry.itemId)
    return { entry, itemName: item?.name ?? 'Unknown' }
  }, [entryId])

  const [packsToSplit, setPacksToSplit] = useState('')
  const [splitMode, setSplitMode] = useState<SplitMode>('weight')
  const [targetWeightGrams, setTargetWeightGrams] = useState('')
  const [targetWeightUnit, setTargetWeightUnit] = useState<'gms' | 'kg'>('gms')
  const [targetPackCount, setTargetPackCount] = useState('')
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isSplitting, setIsSplitting] = useState(false)

  const sourceGrams = data ? packLabelToGrams(data.entry.packLabel) : null
  const isWeightBased = sourceGrams !== null && sourceGrams > 0

  const parsedPacksToSplit = Math.max(Math.round(Number(packsToSplit) || 0), 0)

  const calculation = useMemo(() => {
    if (!data || !isWeightBased || !sourceGrams || parsedPacksToSplit <= 0) {
      return null
    }
    if (parsedPacksToSplit > data.entry.quantity) return null

    const totalGrams = parsedPacksToSplit * sourceGrams

    if (splitMode === 'weight') {
      const rawTargetGrams = Number(targetWeightGrams) || 0
      const targetGrams =
        targetWeightUnit === 'kg' ? rawTargetGrams * 1000 : rawTargetGrams
      if (targetGrams <= 0 || targetGrams >= totalGrams) return null
      if (totalGrams % targetGrams !== 0) return null

      const resultQty = totalGrams / targetGrams
      const perGramCost = data.entry.buyingRate / sourceGrams
      const newBuyingRate = Math.round(perGramCost * targetGrams * 100) / 100

      return {
        targetQty: resultQty,
        targetGrams,
        targetPackLabel: gramsToPackLabel(targetGrams),
        targetBuyingRate: newBuyingRate,
        totalGrams,
        remaining: data.entry.quantity - parsedPacksToSplit,
      }
    }

    const count = Math.round(Number(targetPackCount) || 0)
    if (count <= 0 || count <= parsedPacksToSplit) return null
    if (totalGrams % count !== 0) return null

    const targetGrams = totalGrams / count
    const perGramCost = data.entry.buyingRate / sourceGrams
    const newBuyingRate = Math.round(perGramCost * targetGrams * 100) / 100

    return {
      targetQty: count,
      targetGrams,
      targetPackLabel: gramsToPackLabel(targetGrams),
      targetBuyingRate: newBuyingRate,
      totalGrams,
      remaining: data.entry.quantity - parsedPacksToSplit,
    }
  }, [
    data,
    isWeightBased,
    sourceGrams,
    parsedPacksToSplit,
    splitMode,
    targetWeightGrams,
    targetWeightUnit,
    targetPackCount,
  ])

  const handleSplit = async () => {
    if (!data || !calculation) return

    setIsSplitting(true)
    try {
      await splitStockEntry(
        data.entry.id,
        parsedPacksToSplit,
        calculation.targetPackLabel,
        calculation.targetQty,
        calculation.targetBuyingRate,
      )
      showToast(
        `Split ${parsedPacksToSplit}x${data.entry.packLabel} into ${calculation.targetQty}x${calculation.targetPackLabel}`,
        'success',
      )
      setIsConfirmOpen(false)
      void navigate('/stock')
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not split stock.'
      showToast(message, 'error')
    } finally {
      setIsSplitting(false)
    }
  }

  if (data === undefined) {
    return (
      <section className="rounded-xl border bg-card p-4 shadow-sm">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </section>
    )
  }

  if (data === null || !isWeightBased) {
    return (
      <section className="space-y-4 pb-4">
        <BackLink />
        <EmptyState
          title="Cannot split"
          description={
            data === null
              ? 'Stock entry not found.'
              : 'Only weight-based packs (kg/gm) can be split.'
          }
        />
      </section>
    )
  }

  const { entry, itemName } = data

  return (
    <section className="space-y-4 pb-4">
      <BackLink />
      <PageHeader title="Split Stock" subtitle={itemName} />

      {/* Current stock info */}
      <section className="rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-sm font-semibold text-muted-foreground">
          Current Stock Entry
        </h2>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border bg-background p-2">
            <p className="text-xs text-muted-foreground">Packs</p>
            <p className="text-xl font-bold text-foreground">
              {entry.quantity}
            </p>
          </div>
          <div className="rounded-lg border bg-background p-2">
            <p className="text-xs text-muted-foreground">Pack size</p>
            <p className="text-xl font-bold text-foreground">
              {entry.packLabel}
            </p>
          </div>
          <div className="rounded-lg border bg-background p-2">
            <p className="text-xs text-muted-foreground">Rate/pack</p>
            <p className="text-xl font-bold text-foreground">
              {formatCurrency(entry.buyingRate)}
            </p>
          </div>
        </div>
      </section>

      {/* Packs to split */}
      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-sm font-semibold text-muted-foreground">
          How many packs to split?
        </h2>
        <label className="space-y-1">
          <span className="text-sm font-medium text-foreground">
            Packs to split (of {entry.quantity})
          </span>
          <input
            className="h-11 w-full rounded-lg border bg-background px-3 text-base"
            max={entry.quantity}
            min={1}
            onChange={(e) => setPacksToSplit(e.target.value)}
            placeholder={String(entry.quantity)}
            step="1"
            type="number"
            value={packsToSplit}
          />
        </label>
      </section>

      {/* Split mode */}
      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-sm font-semibold text-muted-foreground">
          Split method
        </h2>
        <div className="flex gap-2">
          <button
            className={
              splitMode === 'weight'
                ? 'flex-1 rounded-lg border border-emerald-500 bg-emerald-50 p-2.5 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                : 'flex-1 rounded-lg border p-2.5 text-sm font-medium text-muted-foreground'
            }
            onClick={() => setSplitMode('weight')}
            type="button"
          >
            By weight
          </button>
          <button
            className={
              splitMode === 'packs'
                ? 'flex-1 rounded-lg border border-emerald-500 bg-emerald-50 p-2.5 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                : 'flex-1 rounded-lg border p-2.5 text-sm font-medium text-muted-foreground'
            }
            onClick={() => setSplitMode('packs')}
            type="button"
          >
            By no. of packs
          </button>
        </div>

        {splitMode === 'weight' ? (
          <div className="flex gap-2">
            <label className="flex-1 space-y-1">
              <span className="text-sm font-medium text-foreground">
                Target weight per pack
              </span>
              <input
                className="h-11 w-full rounded-lg border bg-background px-3 text-base"
                min={1}
                onChange={(e) => setTargetWeightGrams(e.target.value)}
                placeholder="e.g. 100"
                step="1"
                type="number"
                value={targetWeightGrams}
              />
            </label>
            <label className="w-24 space-y-1">
              <span className="text-sm font-medium text-foreground">Unit</span>
              <select
                className="h-11 w-full rounded-lg border bg-background px-2 text-base"
                onChange={(e) =>
                  setTargetWeightUnit(e.target.value as 'gms' | 'kg')
                }
                value={targetWeightUnit}
              >
                <option value="gms">gms</option>
                <option value="kg">kg</option>
              </select>
            </label>
          </div>
        ) : (
          <label className="space-y-1">
            <span className="text-sm font-medium text-foreground">
              Total packs after split
            </span>
            <input
              className="h-11 w-full rounded-lg border bg-background px-3 text-base"
              min={2}
              onChange={(e) => setTargetPackCount(e.target.value)}
              placeholder="e.g. 10"
              step="1"
              type="number"
              value={targetPackCount}
            />
          </label>
        )}
      </section>

      {/* Preview */}
      {calculation ? (
        <section className="rounded-xl border bg-card p-3 shadow-sm">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Preview
          </h2>
          <div className="mt-2 space-y-2">
            <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 dark:border-red-800 dark:bg-red-950/20">
              <p className="text-xs text-red-600 dark:text-red-400">Before</p>
              <p className="text-sm font-semibold text-foreground">
                {parsedPacksToSplit} x {entry.packLabel} @{' '}
                {formatCurrency(entry.buyingRate)}/pack
              </p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 dark:border-emerald-800 dark:bg-emerald-950/20">
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                After
              </p>
              <p className="text-sm font-semibold text-foreground">
                {calculation.targetQty} x {calculation.targetPackLabel} @{' '}
                {formatCurrency(calculation.targetBuyingRate)}/pack
              </p>
            </div>
            {calculation.remaining > 0 ? (
              <p className="text-xs text-muted-foreground">
                Remaining unchanged: {calculation.remaining} x {entry.packLabel}
              </p>
            ) : null}
          </div>
        </section>
      ) : parsedPacksToSplit > 0 && (targetWeightGrams || targetPackCount) ? (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-3 shadow-sm dark:border-amber-800 dark:bg-amber-950/20">
          <p className="text-sm text-amber-700 dark:text-amber-400">
            Total weight must divide evenly into the target pack size. No
            fractional packs allowed.
          </p>
        </section>
      ) : null}

      {/* Action */}
      <div className="flex justify-end">
        <Button
          disabled={!calculation || isSplitting}
          onClick={() => setIsConfirmOpen(true)}
          type="button"
        >
          {isSplitting ? 'Splitting...' : 'Split Stock'}
        </Button>
      </div>

      <ConfirmDialog
        cancelLabel="Back"
        confirmLabel={isSplitting ? 'Splitting...' : 'Confirm Split'}
        message={
          calculation
            ? `Split ${parsedPacksToSplit}x${entry.packLabel} into ${calculation.targetQty}x${calculation.targetPackLabel}?`
            : ''
        }
        onCancel={() => {
          if (!isSplitting) setIsConfirmOpen(false)
        }}
        onConfirm={() => void handleSplit()}
        open={isConfirmOpen}
        title="Confirm Stock Split"
      />
    </section>
  )
}

function BackLink() {
  return (
    <Link
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      to="/stock"
    >
      <ArrowLeft className="size-4" />
      Back to stock
    </Link>
  )
}
