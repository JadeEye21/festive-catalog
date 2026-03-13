import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  useToast,
} from '@/components/shared'
import { ComboSelect } from '@/components/shared/ComboSelect'
import { Button } from '@/components/ui/button'
import { db } from '@/db/database'
import { useInvoices } from '@/hooks/useInvoices'
import { useItems } from '@/hooks/useItems'
import { useSellingPrices } from '@/hooks/useSellingPrices'
import { generateInvoiceImageDataUrl } from '@/lib/invoiceImage'
import type { Invoice, InvoiceLine, PaymentMethod } from '@/types/models'

type WeightUnit = 'none' | 'kg' | 'gms'

interface SaleLineDraft {
  id: string
  itemId: string
  quantity: string
  weightValue: string
  weightUnit: WeightUnit
  sellingPrice: string
  autoLoadedPrice: string
  isPriceModified: boolean
}

const paymentOptions: PaymentMethod[] = ['UPI', 'CASH']

const parseWeightSuggestion = (
  packLabel?: string,
): { value: string; unit: WeightUnit } | null => {
  const normalized = (packLabel ?? '').trim().toLowerCase().replace(/\s+/g, '')
  const match = normalized.match(/^(\d+(?:\.\d+)?)(kg|g|gm|gms)?$/)
  if (!match) return null

  const rawUnit = match[2] ?? 'none'
  const unit: WeightUnit =
    rawUnit === 'kg' ? 'kg' : rawUnit === 'none' ? 'none' : 'gms'

  return {
    value: match[1],
    unit,
  }
}

const toWeightKey = (value: string, unit: WeightUnit) => `${value}|${unit}`
const toWeightLabel = (value: string, unit: WeightUnit) =>
  unit === 'none' ? value : `${value}${unit}`

const createEmptyLine = (): SaleLineDraft => ({
  id: crypto.randomUUID(),
  itemId: '',
  quantity: '1',
  weightValue: '1',
  weightUnit: 'none',
  sellingPrice: '0',
  autoLoadedPrice: '0',
  isPriceModified: false,
})

export function SaleScreen() {
  const { items, isLoading: isItemsLoading } = useItems()
  const {
    latestSellingPriceByItemPack,
    normalizePackLabel,
    priceKey,
    getWeightNormalizedPrice,
    isLoading: isPricesLoading,
  } = useSellingPrices()
  const { createInvoice } = useInvoices()
  const stockEntries = useLiveQuery(
    () => db.stockEntries.toArray().then((r) => r.filter((x) => !x._deleted)),
    [],
  )
  const invoiceLines = useLiveQuery(
    () => db.invoiceLines.toArray().then((r) => r.filter((x) => !x._deleted)),
    [],
  )
  const { showToast } = useToast()

  const recentDeliveryCharges = useLiveQuery(async () => {
    const invoices = await db.invoices
      .orderBy('createdAt')
      .reverse()
      .filter(
        (inv) =>
          !inv._deleted && !!inv.deliveryCharge && inv.deliveryCharge > 0,
      )
      .limit(20)
      .toArray()
    const unique = [...new Set(invoices.map((inv) => inv.deliveryCharge!))]
    return unique.sort((a, b) => a - b).slice(0, 4)
  }, [])

  const [customerName, setCustomerName] = useState('')
  const [contact, setContact] = useState('')
  const [specialRequest, setSpecialRequest] = useState('')
  const [paymentMode, setPaymentMode] = useState<PaymentMethod>('UPI')
  const [deliveryCharge, setDeliveryCharge] = useState('')
  const [generateBill, setGenerateBill] = useState(false)
  const [lines, setLines] = useState<SaleLineDraft[]>([createEmptyLine()])
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isSavingInvoice, setIsSavingInvoice] = useState(false)
  const [createdInvoiceForBill, setCreatedInvoiceForBill] = useState<{
    invoice: Invoice
    lines: Array<InvoiceLine & { itemName: string }>
  } | null>(null)

  const itemOptions = useMemo(
    () => items.map((item) => ({ value: item.id, label: item.name })),
    [items],
  )

  const isLoading =
    isItemsLoading ||
    isPricesLoading ||
    stockEntries === undefined ||
    invoiceLines === undefined

  const getAutoSellingPrice = (
    itemId: string,
    weightValue: string,
    weightUnit: WeightUnit,
  ) => {
    const weightLabel = toWeightLabel(weightValue, weightUnit)
    const normalizedWeight = normalizePackLabel(weightLabel)
    if (normalizedWeight) {
      const exactMatch = latestSellingPriceByItemPack.get(
        priceKey(itemId, normalizedWeight),
      )
      if (exactMatch) return exactMatch.sellingPrice
    }

    const normalized = getWeightNormalizedPrice(itemId, weightLabel)
    if (normalized !== null) return normalized

    const itemDefault = latestSellingPriceByItemPack.get(
      priceKey(itemId),
    )?.sellingPrice
    return itemDefault ?? 0
  }

  const stockByItemWeight = useMemo(() => {
    const available = new Map<string, number>()

    for (const entry of stockEntries ?? []) {
      const parsed = parseWeightSuggestion(entry.packLabel)
      if (!parsed) continue
      const weightKey = toWeightKey(parsed.value, parsed.unit)
      const key = `${entry.itemId}::${weightKey}`
      available.set(key, (available.get(key) ?? 0) + entry.quantity)
    }

    for (const line of invoiceLines ?? []) {
      if (!line.weightLabel) continue
      const parsed = parseWeightSuggestion(line.weightLabel)
      if (!parsed) continue
      const weightKey = toWeightKey(parsed.value, parsed.unit)
      const key = `${line.itemId}::${weightKey}`
      available.set(key, (available.get(key) ?? 0) - line.quantity)
    }

    return available
  }, [invoiceLines, stockEntries])

  const weightSuggestionsByItem = useMemo(() => {
    const suggestions = new Map<
      string,
      Array<{ value: string; unit: WeightUnit }>
    >()

    for (const entry of stockEntries ?? []) {
      const parsed = parseWeightSuggestion(entry.packLabel)
      if (!parsed) continue

      const weightKey = toWeightKey(parsed.value, parsed.unit)
      const availKey = `${entry.itemId}::${weightKey}`
      const availableQty = stockByItemWeight.get(availKey) ?? 0
      if (availableQty <= 0) continue

      const current = suggestions.get(entry.itemId) ?? []
      const dedupKey = `${parsed.value}-${parsed.unit}`
      if (
        !current.some(
          (candidate) => `${candidate.value}-${candidate.unit}` === dedupKey,
        )
      ) {
        current.push(parsed)
        suggestions.set(entry.itemId, current)
      }
    }

    for (const [itemId, values] of suggestions.entries()) {
      values.sort((a, b) => Number(a.value) - Number(b.value))
      suggestions.set(itemId, values)
    }

    return suggestions
  }, [stockByItemWeight, stockEntries])

  const lineTotal = (line: SaleLineDraft) => {
    const qty = Number(line.quantity)
    const price = Number(line.sellingPrice)
    if (!Number.isFinite(qty) || !Number.isFinite(price)) return 0
    return qty * price
  }

  const lineItemsTotal = useMemo(
    () => lines.reduce((sum, line) => sum + lineTotal(line), 0),
    [lines],
  )

  const parsedDeliveryCharge = Math.max(
    Math.round(Number(deliveryCharge) || 0),
    0,
  )
  const grandTotal = lineItemsTotal + parsedDeliveryCharge

  const addLine = () => {
    const lastLine = lines.at(-1)
    if (
      lastLine &&
      (!lastLine.itemId ||
        !lastLine.quantity.trim() ||
        !lastLine.weightValue.trim() ||
        !lastLine.sellingPrice.trim())
    ) {
      showToast(
        'Complete the current item row before adding a new one.',
        'warning',
      )
      return
    }

    setLines((current) => [...current, createEmptyLine()])
  }

  const removeLine = (lineId: string) => {
    setLines((current) =>
      current.length === 1
        ? current.map((line) =>
            line.id === lineId ? { ...createEmptyLine(), id: line.id } : line,
          )
        : current.filter((line) => line.id !== lineId),
    )
  }

  const updateLine = (lineId: string, updates: Partial<SaleLineDraft>) => {
    setLines((current) =>
      current.map((line) =>
        line.id === lineId ? { ...line, ...updates } : line,
      ),
    )
  }

  const onItemChange = (lineId: string, itemId: string) => {
    const weightSuggestions = weightSuggestionsByItem.get(itemId) ?? []
    const defaultWeight = weightSuggestions[0]
    const weightValue = defaultWeight?.value ?? ''
    const weightUnit = defaultWeight?.unit ?? 'none'
    const defaultPrice =
      itemId && weightValue
        ? getAutoSellingPrice(itemId, weightValue, weightUnit)
        : 0

    updateLine(lineId, {
      itemId,
      sellingPrice: String(defaultPrice),
      autoLoadedPrice: String(defaultPrice),
      isPriceModified: false,
      weightValue,
      weightUnit,
    })
  }

  const onWeightChange = (lineId: string, value: string, unit: WeightUnit) => {
    setLines((current) =>
      current.map((line) => {
        if (line.id !== lineId) return line
        const autoPrice = line.itemId
          ? getAutoSellingPrice(line.itemId, value, unit)
          : 0
        return {
          ...line,
          weightValue: value,
          weightUnit: unit,
          sellingPrice: String(autoPrice),
          autoLoadedPrice: String(autoPrice),
          isPriceModified: false,
        }
      }),
    )
  }

  const onSellingPriceChange = (lineId: string, nextPrice: string) => {
    setLines((current) =>
      current.map((line) => {
        if (line.id !== lineId) return line
        const isPriceModified =
          Number(nextPrice || 0) !== Number(line.autoLoadedPrice || 0)
        return {
          ...line,
          sellingPrice: nextPrice,
          isPriceModified,
        }
      }),
    )
  }

  const validateDraft = () => {
    if (!customerName.trim()) {
      showToast('Customer name is required.', 'warning')
      return false
    }

    if (lines.length === 0) {
      showToast('Add at least one item.', 'warning')
      return false
    }

    const requestedByItemWeight = new Map<string, number>()

    for (const line of lines) {
      if (!line.itemId) {
        showToast('Please select item on all rows.', 'warning')
        return false
      }

      const qty = Number(line.quantity)
      const weightValue = Number(line.weightValue)
      const price = Number(line.sellingPrice)
      const hasWeightSuggestions =
        (weightSuggestionsByItem.get(line.itemId)?.length ?? 0) > 0
      const weightKey = toWeightKey(line.weightValue, line.weightUnit)
      const itemWeightKey = `${line.itemId}::${weightKey}`

      if (!Number.isFinite(qty) || qty <= 0) {
        showToast('Quantity must be greater than 0.', 'warning')
        return false
      }
      if (!Number.isInteger(qty)) {
        showToast('Quantity must be an integer.', 'warning')
        return false
      }

      if (!Number.isFinite(weightValue) || weightValue <= 0) {
        showToast('Weight must be greater than 0.', 'warning')
        return false
      }
      if (!hasWeightSuggestions) {
        showToast('No saved stock weights for selected item.', 'warning')
        return false
      }

      if (!Number.isFinite(price) || price < 0) {
        showToast('Selling price cannot be negative.', 'warning')
        return false
      }
      if (!Number.isInteger(price)) {
        showToast('Selling price must be an integer.', 'warning')
        return false
      }

      requestedByItemWeight.set(
        itemWeightKey,
        (requestedByItemWeight.get(itemWeightKey) ?? 0) + qty,
      )
    }

    for (const [
      itemWeightKey,
      requestedQty,
    ] of requestedByItemWeight.entries()) {
      const [itemId, weightKey] = itemWeightKey.split('::')
      const availableQty = stockByItemWeight.get(itemWeightKey) ?? 0
      if (requestedQty > availableQty) {
        const item = items.find((entry) => entry.id === itemId)
        showToast(
          `Stock too low for ${item?.name ?? 'item'} (${weightKey.replace('|', '')}): ${requestedQty} requested, ${availableQty} available.`,
          'warning',
        )
        return false
      }
    }

    return true
  }

  const validateInvoiceUi = () => {
    if (!validateDraft()) return
    showToast('Invoice data looks valid.', 'success')
  }

  const resetForm = () => {
    setCustomerName('')
    setContact('')
    setSpecialRequest('')
    setPaymentMode('UPI')
    setDeliveryCharge('')
    setLines([createEmptyLine()])
  }

  const openGenerateConfirmation = () => {
    if (!validateDraft()) return
    setIsConfirmOpen(true)
  }

  const saveInvoice = async () => {
    if (!validateDraft()) return

    setIsSavingInvoice(true)
    try {
      const created = await createInvoice({
        invoice: {
          customerName: customerName.trim(),
          customerPhone: contact.trim() || undefined,
          specialRequest: specialRequest.trim() || undefined,
          paymentMethod: paymentMode,
          deliveryCharge: parsedDeliveryCharge || undefined,
        },
        lines: lines.map((line) => ({
          itemId: line.itemId,
          weightLabel: toWeightLabel(line.weightValue, line.weightUnit),
          quantity: Number(line.quantity),
          unitPrice: Number(line.sellingPrice),
          isPriceModified: line.isPriceModified,
        })),
      })

      showToast(`Invoice ${created.invoice.invoiceNumber} created.`, 'success')
      setIsConfirmOpen(false)

      if (generateBill) {
        const itemIds = [...new Set(created.lines.map((l) => l.itemId))]
        const allItems = await db.items.where('id').anyOf(itemIds).toArray()
        const itemMap = new Map(allItems.map((i) => [i.id, i]))
        setCreatedInvoiceForBill({
          invoice: created.invoice,
          lines: created.lines.map((l) => ({
            ...l,
            itemName: itemMap.get(l.itemId)?.name ?? 'Unknown',
          })),
        })
      } else {
        resetForm()
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not create invoice.'
      showToast(message, 'error')
    } finally {
      setIsSavingInvoice(false)
    }
  }

  const [billPreviewUrl, setBillPreviewUrl] = useState<string | null>(null)

  const handleShareBill = useCallback(async () => {
    if (!createdInvoiceForBill) return

    setIsSavingInvoice(true)
    try {
      const dataUrl = await generateInvoiceImageDataUrl(
        createdInvoiceForBill.invoice,
        createdInvoiceForBill.lines,
      )
      setBillPreviewUrl(dataUrl)
      showToast('Bill generated. Long-press to share.', 'success')
    } catch {
      showToast('Could not generate bill image.', 'error')
    } finally {
      setIsSavingInvoice(false)
    }
  }, [createdInvoiceForBill, showToast])

  const closeBillPreview = () => {
    setBillPreviewUrl(null)
    setCreatedInvoiceForBill(null)
    resetForm()
  }

  useEffect(() => {
    if (createdInvoiceForBill) {
      const timer = setTimeout(() => void handleShareBill(), 100)
      return () => clearTimeout(timer)
    }
  }, [createdInvoiceForBill, handleShareBill])

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: Math.trunc(Math.abs(value)) > 9999 ? 0 : 2,
    }).format(value)

  return (
    <section className="space-y-4 pb-4">
      <PageHeader
        title="New Sale"
        subtitle="Capture invoice details and line items."
      />

      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-base font-semibold text-foreground">Customer</h2>
        <div className="grid gap-2 md:grid-cols-2">
          <label className="space-y-1">
            <span className="text-xs font-medium text-foreground">Name *</span>
            <input
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Customer name"
              type="text"
              value={customerName}
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-foreground">Contact</span>
            <input
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              onChange={(event) => setContact(event.target.value)}
              placeholder="Phone (optional)"
              type="text"
              value={contact}
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-foreground">
              Payment *
            </span>
            <select
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              onChange={(event) =>
                setPaymentMode(event.target.value as PaymentMethod)
              }
              value={paymentMode}
            >
              {paymentOptions.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-foreground">
              Special request
            </span>
            <input
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              onChange={(event) => setSpecialRequest(event.target.value)}
              placeholder="Optional notes"
              type="text"
              value={specialRequest}
            />
          </label>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Invoice items
          </h2>
          <Button onClick={addLine} size="sm" type="button">
            <Plus className="mr-1 size-4" />
            Add item
          </Button>
        </div>

        {isLoading ? (
          <div className="rounded-lg border bg-background p-3 text-sm text-muted-foreground">
            Loading sale helpers...
          </div>
        ) : null}

        {!isLoading && items.length === 0 ? (
          <EmptyState
            title="No catalog items yet"
            description="Add items in Catalog before creating an invoice."
          />
        ) : null}

        {!isLoading && items.length > 0 ? (
          <ul className="space-y-2">
            {lines.map((line, index) => {
              const selectedWeightKey =
                line.weightValue && line.weightUnit
                  ? toWeightKey(line.weightValue, line.weightUnit)
                  : ''
              const availableQty =
                line.itemId && selectedWeightKey
                  ? (stockByItemWeight.get(
                      `${line.itemId}::${selectedWeightKey}`,
                    ) ?? 0)
                  : 0
              const selectedWeightLabel =
                line.weightValue && line.weightUnit
                  ? toWeightLabel(line.weightValue, line.weightUnit)
                  : 'selected weight'
              const subtotal = lineTotal(line)
              const weightSuggestions = line.itemId
                ? (weightSuggestionsByItem.get(line.itemId) ?? [])
                : []

              return (
                <li
                  className="rounded-lg border bg-background p-2"
                  key={line.id}
                >
                  <div className="space-y-2">
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">
                        Item *
                      </span>
                      <ComboSelect
                        emptyText="No items found."
                        onChange={(value) => onItemChange(line.id, value)}
                        options={itemOptions}
                        placeholder="Select item"
                        searchPlaceholder="Search items..."
                        value={line.itemId}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <label className="min-w-0 space-y-1">
                        <span className="text-xs font-medium text-muted-foreground">
                          Qty *
                        </span>
                        <input
                          className="h-10 w-full rounded-lg border bg-card px-2 text-sm"
                          min={0}
                          onChange={(event) =>
                            updateLine(line.id, {
                              quantity: event.target.value,
                            })
                          }
                          step="1"
                          type="number"
                          value={line.quantity}
                        />
                      </label>

                      <label className="min-w-0 space-y-1">
                        <span className="text-xs font-medium text-muted-foreground">
                          Weight *
                        </span>
                        <select
                          className="h-10 w-full rounded-lg border bg-card px-2 text-xs"
                          disabled={weightSuggestions.length === 0}
                          onChange={(event) => {
                            const [value, unit] = event.target.value.split('|')
                            onWeightChange(line.id, value, unit as WeightUnit)
                          }}
                          value={selectedWeightKey}
                        >
                          {weightSuggestions.length === 0 ? (
                            <option value="">No stock</option>
                          ) : (
                            weightSuggestions.map((suggestion) => (
                              <option
                                key={`${line.id}-${suggestion.value}-${suggestion.unit}`}
                                value={toWeightKey(
                                  suggestion.value,
                                  suggestion.unit,
                                )}
                              >
                                {toWeightLabel(
                                  suggestion.value,
                                  suggestion.unit,
                                )}
                              </option>
                            ))
                          )}
                        </select>
                      </label>

                      <label className="min-w-0 space-y-1">
                        <span className="text-xs font-medium text-muted-foreground">
                          Price *
                        </span>
                        <input
                          className="h-10 w-full rounded-lg border bg-card px-2 text-sm"
                          min={0}
                          onChange={(event) =>
                            onSellingPriceChange(line.id, event.target.value)
                          }
                          step="1"
                          type="number"
                          value={line.sellingPrice}
                        />
                      </label>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {line.isPriceModified ? (
                          <span className="shrink-0 rounded-full border border-amber-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                            Modified
                          </span>
                        ) : null}
                      </div>
                      <Button
                        aria-label={`Remove item row ${index + 1}`}
                        onClick={() => removeLine(line.id)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        <Trash2 className="mr-1 size-4" />
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs">
                    {line.itemId && weightSuggestions.length === 0 ? (
                      <p className="w-full text-amber-700 dark:text-amber-400">
                        No stock available for this item.
                      </p>
                    ) : null}
                    <p className="text-muted-foreground">
                      Stock ({selectedWeightLabel}):{' '}
                      <span className="font-semibold">{availableQty}</span>
                    </p>
                    <p className="text-muted-foreground">
                      Total:{' '}
                      <span className="font-semibold text-foreground">
                        {formatCurrency(subtotal)}
                      </span>
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : null}
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-end gap-3">
          <div className="min-w-0 space-y-1">
            <span className="text-xs font-medium text-foreground">
              Delivery ₹
            </span>
            <input
              className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              min={0}
              onChange={(event) => setDeliveryCharge(event.target.value)}
              placeholder="0"
              step="1"
              type="number"
              value={deliveryCharge}
            />
            {recentDeliveryCharges && recentDeliveryCharges.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {recentDeliveryCharges.map((charge) => (
                  <button
                    className={
                      parsedDeliveryCharge === charge
                        ? 'rounded-full border border-emerald-500 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                        : 'rounded-full border px-2 py-0.5 text-[10px] font-medium text-muted-foreground'
                    }
                    key={charge}
                    onClick={() =>
                      setDeliveryCharge(
                        parsedDeliveryCharge === charge ? '' : String(charge),
                      )
                    }
                    type="button"
                  >
                    ₹{charge}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="min-w-0 text-right">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="truncate text-2xl font-bold text-foreground">
              {formatCurrency(grandTotal)}
            </p>
          </div>
        </div>
        {parsedDeliveryCharge > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground">
            <span>
              Items: {formatCurrency(lineItemsTotal)} + Delivery:{' '}
              {formatCurrency(parsedDeliveryCharge)}
            </span>
            <span className="font-semibold text-foreground">{paymentMode}</span>
          </div>
        ) : (
          <div className="text-xs text-muted-foreground">
            Payment:{' '}
            <span className="font-semibold text-foreground">{paymentMode}</span>
          </div>
        )}
      </section>

      <div className="space-y-3">
        <label className="flex items-center gap-2.5">
          <input
            checked={generateBill}
            className="size-5 accent-emerald-600"
            onChange={(event) => setGenerateBill(event.target.checked)}
            type="checkbox"
          />
          <span className="text-sm font-medium text-foreground">
            Generate bill for sharing
          </span>
        </label>
        <div className="flex justify-end gap-2">
          <Button onClick={validateInvoiceUi} type="button" variant="outline">
            Validate
          </Button>
          <Button
            disabled={isSavingInvoice}
            onClick={openGenerateConfirmation}
            type="button"
          >
            {isSavingInvoice ? 'Generating...' : 'Generate Invoice'}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        cancelLabel="Back"
        confirmLabel={isSavingInvoice ? 'Generating...' : 'Generate'}
        message={
          parsedDeliveryCharge > 0
            ? `Generate invoice for ${formatCurrency(grandTotal)} (items ${formatCurrency(lineItemsTotal)} + delivery ${formatCurrency(parsedDeliveryCharge)}) and deduct stock?`
            : `Generate invoice for ${formatCurrency(grandTotal)} and deduct stock for selected items?`
        }
        onCancel={() => {
          if (!isSavingInvoice) setIsConfirmOpen(false)
        }}
        onConfirm={() => void saveInvoice()}
        open={isConfirmOpen}
        title="Confirm Invoice"
      />

      {billPreviewUrl ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/80 p-4"
          role="dialog"
        >
          <div className="w-full max-w-md rounded-xl bg-card p-3 shadow-xl">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Bill Preview
              </h3>
              <Button
                onClick={closeBillPreview}
                size="sm"
                type="button"
                variant="outline"
              >
                Close
              </Button>
            </div>
            <p className="mb-2 text-xs text-muted-foreground">
              Long-press the image below to save or share via WhatsApp.
            </p>
            <img
              alt="Generated bill"
              className="w-full rounded-lg border"
              src={billPreviewUrl}
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}
