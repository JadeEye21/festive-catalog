import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronDown, ChevronUp, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  EmptyState,
  ItemSelector,
  PageHeader,
  SearchBar,
  useToast,
} from '@/components/shared'
import { Button } from '@/components/ui/button'
import { db } from '@/db/database'
import { useItems } from '@/hooks/useItems'
import { useSearch } from '@/hooks/useSearch'
import { useStock } from '@/hooks/useStock'
import { cn } from '@/lib/utils'
import type { PurchasePaymentMethod, StockEntry } from '@/types/models'

type StockSortOption = 'name' | 'low-stock'

interface StockMetrics {
  currentQty: number
}

interface InlineItemFormState {
  name: string
  category: string
}

type PackUnit = 'none' | 'kg' | 'gm'

const LOW_STOCK_THRESHOLD = 5
const categoryOptions = ['sweet', 'savoury', 'dry fruits', 'special'] as const
const purchaseMethodOptions: PurchasePaymentMethod[] = ['UPI', 'CASH']
const packUnitOptions: PackUnit[] = ['none', 'kg', 'gm']

function toLocalDateInputValue(date = new Date()) {
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function formatDateLabel(isoDate: string) {
  const date = new Date(isoDate)
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function lowStockVariant(quantity: number): 'critical' | 'warning' | 'normal' {
  if (quantity <= 0) return 'critical'
  if (quantity <= LOW_STOCK_THRESHOLD) return 'warning'
  return 'normal'
}

function metricsForItem(
  itemId: string,
  entriesByItem: Map<string, StockEntry[]>,
  soldByItem: Map<string, number>,
): StockMetrics {
  const entries = entriesByItem.get(itemId) ?? []
  const totalAdded = entries.reduce((sum, entry) => sum + entry.quantity, 0)
  const totalSold = soldByItem.get(itemId) ?? 0
  const currentQty = totalAdded - totalSold

  return {
    currentQty,
  }
}

function normalizePackLabel(rawLabel: string) {
  const normalized = rawLabel.trim().toLowerCase().replace(/\s+/g, '')
  const match = normalized.match(/^(\d+(?:\.\d+)?)(kg|g|gm|gms|gram|grams)?$/i)

  if (!match) {
    return rawLabel.trim() || 'unspecified'
  }

  const size = Number(match[1])
  const rawUnit = (match[2] ?? 'none').toLowerCase()

  if (rawUnit === 'kg') return `${size}kg`
  if (rawUnit === 'g' || rawUnit === 'gm' || rawUnit === 'gms')
    return `${size}gm`
  if (rawUnit === 'gram' || rawUnit === 'grams') return `${size}gm`

  return `${size}`
}

function buildPackSummary(entries: StockEntry[]) {
  const grouped = new Map<string, number>()

  for (const entry of entries) {
    const key = normalizePackLabel(
      entry.packLabel?.trim() || 'Unspecified size',
    )
    grouped.set(key, (grouped.get(key) ?? 0) + entry.quantity)
  }

  return [...grouped.entries()]
    .sort((a, b) =>
      a[0].localeCompare(b[0], undefined, {
        numeric: true,
        sensitivity: 'base',
      }),
    )
    .map(([packLabel, qty]) => ({ packLabel, qty }))
}

function formatPurchaseMethod(method?: PurchasePaymentMethod) {
  return method ?? 'Unknown'
}

export function StockScreen() {
  const { items, isLoading: isItemsLoading, addItem } = useItems()
  const { stockEntries, isLoading: isStockLoading, addStockEntry } = useStock()
  const invoiceLines = useLiveQuery(() => db.invoiceLines.toArray(), [])
  const { showToast } = useToast()

  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState<StockSortOption>('name')
  const [isAddStockOpen, setIsAddStockOpen] = useState(false)
  const [selectedItemId, setSelectedItemId] = useState<string | undefined>()
  const [buyingRate, setBuyingRate] = useState('')
  const [quantity, setQuantity] = useState('')
  const [packSizeValue, setPackSizeValue] = useState('')
  const [packUnit, setPackUnit] = useState<PackUnit>('gm')
  const [purchasePaymentMethod, setPurchasePaymentMethod] =
    useState<PurchasePaymentMethod>('UPI')
  const [supplierName, setSupplierName] = useState('')
  const [notes, setNotes] = useState('')
  const [dateAdded, setDateAdded] = useState(toLocalDateInputValue())
  const [isSaving, setIsSaving] = useState(false)
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<string[]>([])
  const [showInlineItemForm, setShowInlineItemForm] = useState(false)
  const [inlineItemForm, setInlineItemForm] = useState<InlineItemFormState>({
    name: '',
    category: '',
  })

  const { results: filteredItems } = useSearch(items, query, 300)

  const entriesByItem = useMemo(() => {
    const grouped = new Map<string, StockEntry[]>()

    for (const entry of stockEntries) {
      const current = grouped.get(entry.itemId) ?? []
      grouped.set(entry.itemId, [...current, entry])
    }

    for (const [itemId, entries] of grouped) {
      grouped.set(
        itemId,
        [...entries].sort(
          (a, b) =>
            new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime(),
        ),
      )
    }

    return grouped
  }, [stockEntries])

  const soldByItem = useMemo(() => {
    const sold = new Map<string, number>()
    for (const line of invoiceLines ?? []) {
      sold.set(line.itemId, (sold.get(line.itemId) ?? 0) + line.quantity)
    }
    return sold
  }, [invoiceLines])

  const stockRows = useMemo(() => {
    const rows = filteredItems.map((item) => ({
      item,
      metrics: metricsForItem(item.id, entriesByItem, soldByItem),
    }))

    if (sortBy === 'low-stock') {
      return rows.sort((a, b) => {
        if (a.metrics.currentQty !== b.metrics.currentQty) {
          return a.metrics.currentQty - b.metrics.currentQty
        }
        return a.item.name.localeCompare(b.item.name, undefined, {
          sensitivity: 'base',
        })
      })
    }

    return rows.sort((a, b) =>
      a.item.name.localeCompare(b.item.name, undefined, {
        sensitivity: 'base',
      }),
    )
  }, [entriesByItem, filteredItems, soldByItem, sortBy])

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedItemId),
    [items, selectedItemId],
  )

  const resetAddStockForm = () => {
    setSelectedItemId(undefined)
    setBuyingRate('')
    setQuantity('')
    setPackSizeValue('')
    setPackUnit('gm')
    setPurchasePaymentMethod('UPI')
    setSupplierName('')
    setNotes('')
    setDateAdded(toLocalDateInputValue())
    setShowInlineItemForm(false)
    setInlineItemForm({ name: '', category: '' })
  }

  const toggleHistory = (itemId: string) => {
    setExpandedHistoryIds((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    )
  }

  const saveInlineItem = async () => {
    if (!inlineItemForm.name.trim()) {
      showToast('Item name is required.', 'warning')
      return
    }

    if (!inlineItemForm.category.trim()) {
      showToast('Category is required.', 'warning')
      return
    }

    try {
      const newItem = await addItem({
        name: inlineItemForm.name,
        category: inlineItemForm.category,
      })
      setSelectedItemId(newItem.id)
      setInlineItemForm({ name: '', category: '' })
      setShowInlineItemForm(false)
      showToast('Item added. Continue stock entry.', 'success')
    } catch {
      showToast('Could not add item.', 'error')
    }
  }

  const saveStockEntry = async () => {
    const parsedBuyingRate = Number(buyingRate)
    const parsedQuantity = Number(quantity)

    if (!selectedItemId) {
      showToast('Please select an item.', 'warning')
      return
    }

    if (!Number.isFinite(parsedBuyingRate) || parsedBuyingRate <= 0) {
      showToast('Buying rate must be greater than 0.', 'warning')
      return
    }

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      showToast('Quantity must be greater than 0.', 'warning')
      return
    }

    if (!packSizeValue.trim()) {
      showToast('Pack size is required.', 'warning')
      return
    }

    const parsedPackSizeValue = Number(packSizeValue)
    if (!Number.isFinite(parsedPackSizeValue) || parsedPackSizeValue <= 0) {
      showToast('Pack size must be greater than 0.', 'warning')
      return
    }

    if (!supplierName.trim()) {
      showToast('Supplier name is required.', 'warning')
      return
    }

    const finalPackLabel =
      packUnit === 'none'
        ? `${parsedPackSizeValue}`
        : `${parsedPackSizeValue}${packUnit}`

    setIsSaving(true)

    try {
      await addStockEntry({
        itemId: selectedItemId,
        buyingRate: parsedBuyingRate,
        quantity: parsedQuantity,
        packLabel: finalPackLabel,
        purchasePaymentMethod,
        supplierName,
        notes: notes.trim() || undefined,
        dateAdded: new Date(dateAdded).toISOString(),
      })
      showToast('Stock added successfully.', 'success')
      resetAddStockForm()
      setIsAddStockOpen(false)
    } catch {
      showToast('Could not add stock entry.', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const isLoading =
    isItemsLoading || isStockLoading || invoiceLines === undefined

  return (
    <section className="space-y-4">
      <PageHeader
        title="Stock Management"
        subtitle="Track incoming packs by size and maintain purchase details."
        action={
          <Button
            type="button"
            onClick={() => setIsAddStockOpen((value) => !value)}
          >
            <Plus className="mr-1 size-4" />
            {isAddStockOpen ? 'Close Form' : 'Add Stock'}
          </Button>
        }
      />

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
        <SearchBar value={query} onChange={setQuery} />
        <select
          className="h-12 rounded-xl border bg-card px-3 text-base"
          onChange={(event) => setSortBy(event.target.value as StockSortOption)}
          value={sortBy}
        >
          <option value="name">Sort: Name (A-Z)</option>
          <option value="low-stock">Sort: Stock level (low first)</option>
        </select>
      </div>

      {isAddStockOpen ? (
        <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-foreground">
            Add Stock Entry
          </h2>

          <ItemSelector
            items={items}
            onSelect={(item) => {
              setSelectedItemId(item.id)
              setShowInlineItemForm(false)
            }}
            onAddNew={() => setShowInlineItemForm(true)}
            selectedItemId={selectedItemId}
          />

          {showInlineItemForm ? (
            <div className="space-y-3 rounded-lg border bg-background p-3">
              <h3 className="text-sm font-semibold text-foreground">
                Quick Add Item
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  className="h-12 rounded-lg border bg-card px-3 text-base"
                  onChange={(event) =>
                    setInlineItemForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Item name"
                  type="text"
                  value={inlineItemForm.name}
                />
                <select
                  className="h-12 rounded-lg border bg-card px-3 text-base"
                  onChange={(event) =>
                    setInlineItemForm((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                  value={inlineItemForm.category}
                >
                  <option value="">Select category</option>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <Button onClick={saveInlineItem} size="sm" type="button">
                  Save Item
                </Button>
                <Button
                  onClick={() => setShowInlineItemForm(false)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}

          {selectedItem ? (
            <p className="text-sm text-muted-foreground">
              Selected item:{' '}
              <span className="font-semibold text-foreground">
                {selectedItem.name}
              </span>
            </p>
          ) : null}

          <div className="grid gap-3 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">
                Pack size *
              </span>
              <div className="grid grid-cols-[minmax(0,1fr)_110px] gap-2">
                <input
                  className="h-12 rounded-lg border bg-background px-3 text-base"
                  min={0}
                  onChange={(event) => setPackSizeValue(event.target.value)}
                  placeholder="500"
                  step="0.01"
                  type="number"
                  value={packSizeValue}
                />
                <select
                  className="h-12 rounded-lg border bg-background px-3 text-base"
                  onChange={(event) =>
                    setPackUnit(event.target.value as PackUnit)
                  }
                  value={packUnit}
                >
                  {packUnitOptions.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">
                Buying price (per pack) *
              </span>
              <input
                className="h-12 rounded-lg border bg-background px-3 text-base"
                min={0}
                onChange={(event) => setBuyingRate(event.target.value)}
                placeholder="e.g. 120"
                step="0.01"
                type="number"
                value={buyingRate}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">
                Number of packs *
              </span>
              <input
                className="h-12 rounded-lg border bg-background px-3 text-base"
                min={0}
                onChange={(event) => setQuantity(event.target.value)}
                placeholder="e.g. 15"
                step="0.01"
                type="number"
                value={quantity}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">
                Purchase payment method *
              </span>
              <select
                className="h-12 rounded-lg border bg-background px-3 text-base"
                onChange={(event) =>
                  setPurchasePaymentMethod(
                    event.target.value as PurchasePaymentMethod,
                  )
                }
                value={purchasePaymentMethod}
              >
                {purchaseMethodOptions.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">
                Supplier name *
              </span>
              <input
                className="h-12 rounded-lg border bg-background px-3 text-base"
                onChange={(event) => setSupplierName(event.target.value)}
                placeholder="Whom did you purchase from?"
                type="text"
                value={supplierName}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">Date</span>
              <input
                className="h-12 rounded-lg border bg-background px-3 text-base"
                onChange={(event) => setDateAdded(event.target.value)}
                type="date"
                value={dateAdded}
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="text-sm font-medium text-foreground">
                Notes (optional)
              </span>
              <input
                className="h-12 rounded-lg border bg-background px-3 text-base"
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Supplier, remarks, etc."
                type="text"
                value={notes}
              />
            </label>
          </div>

          <div className="flex gap-2">
            <Button disabled={isSaving} onClick={saveStockEntry} type="button">
              {isSaving ? 'Saving...' : 'Save Stock'}
            </Button>
            <Button
              disabled={isSaving}
              onClick={() => {
                resetAddStockForm()
                setIsAddStockOpen(false)
              }}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
          </div>
        </section>
      ) : null}

      {isLoading ? (
        <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground shadow-sm">
          Loading stock data...
        </div>
      ) : null}

      {!isLoading && stockRows.length === 0 ? (
        <EmptyState
          title="No items found"
          description="Try changing search text or add catalog items first."
        />
      ) : null}

      {!isLoading && stockRows.length > 0 ? (
        <ul className="space-y-3">
          {stockRows.map(({ item, metrics }) => {
            const variant = lowStockVariant(metrics.currentQty)
            const isExpanded = expandedHistoryIds.includes(item.id)
            const history = entriesByItem.get(item.id) ?? []
            const packSummary = buildPackSummary(history)

            return (
              <li
                className={cn(
                  'rounded-xl border bg-card p-4 shadow-sm',
                  variant === 'warning' &&
                    'border-amber-400 bg-amber-50/50 dark:bg-amber-950/20',
                  variant === 'critical' &&
                    'border-red-400 bg-red-50/60 dark:bg-red-950/20',
                )}
                key={item.id}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {item.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {item.category ?? 'Uncategorized'}
                    </p>
                    {packSummary.length > 0 ? (
                      <div className="mt-2 space-y-1">
                        {packSummary.map(({ packLabel, qty }) => (
                          <div
                            className="grid grid-cols-[minmax(110px,auto)_minmax(0,1fr)] items-center gap-2 text-sm"
                            key={`${item.id}-${packLabel}`}
                          >
                            <span className="font-semibold text-foreground">
                              {qty} packs
                            </span>
                            <span className="text-muted-foreground">
                              {packLabel}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-muted-foreground">
                        No pack entries yet
                      </p>
                    )}
                  </div>

                  <div className="grid min-w-[240px] grid-cols-1 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">
                        Current packs (net)
                      </p>
                      <p className="font-semibold text-foreground">
                        {metrics.currentQty}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <p
                        className={cn(
                          'font-semibold',
                          variant === 'normal' &&
                            'text-emerald-700 dark:text-emerald-400',
                          variant === 'warning' &&
                            'text-amber-700 dark:text-amber-400',
                          variant === 'critical' &&
                            'text-red-700 dark:text-red-400',
                        )}
                      >
                        {variant === 'normal'
                          ? 'Healthy'
                          : variant === 'warning'
                            ? 'Low stock'
                            : 'Out of stock'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <Button
                    onClick={() => toggleHistory(item.id)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="mr-1 size-4" />
                        Hide History
                      </>
                    ) : (
                      <>
                        <ChevronDown className="mr-1 size-4" />
                        Show History
                      </>
                    )}
                  </Button>
                </div>

                {isExpanded ? (
                  <div className="mt-3 rounded-lg border bg-background p-3">
                    {history.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No stock entries yet for this item.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {history.map((entry) => (
                          <li
                            className="rounded-md border p-2 text-sm"
                            key={entry.id}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-medium text-foreground">
                                {formatDateLabel(entry.dateAdded)}
                              </span>
                              <span className="text-muted-foreground">
                                {entry.quantity} packs of{' '}
                                {normalizePackLabel(
                                  entry.packLabel ?? 'Unspecified size',
                                )}
                              </span>
                            </div>
                            <p className="mt-1 text-muted-foreground">
                              Buying price:{' '}
                              {new Intl.NumberFormat('en-IN', {
                                style: 'currency',
                                currency: 'INR',
                                maximumFractionDigits: 2,
                              }).format(entry.buyingRate)}{' '}
                              • Paid via{' '}
                              {formatPurchaseMethod(
                                entry.purchasePaymentMethod,
                              )}{' '}
                              • Supplier: {entry.supplierName ?? 'N/A'}
                            </p>
                            {entry.notes ? (
                              <p className="mt-1 text-muted-foreground">
                                Notes: {entry.notes}
                              </p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}
