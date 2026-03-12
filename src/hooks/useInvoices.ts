import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '@/db/database'
import { logSyncChanges } from '@/db/syncQueue'
import { generateNextInvoiceNumber } from '@/lib/invoice'
import type {
  Invoice,
  InvoiceInput,
  InvoiceLine,
  InvoiceLineInput,
  StockEntry,
} from '@/types/models'

export interface CreateInvoiceInput {
  invoice: InvoiceInput
  lines: InvoiceLineInput[]
}

export interface CreatedInvoice {
  invoice: Invoice
  lines: InvoiceLine[]
}

function normalizeWeightLabel(rawWeightLabel: string): string {
  const normalized = rawWeightLabel.trim().toLowerCase().replace(/\s+/g, '')
  const match = normalized.match(/^(\d+(?:\.\d+)?)(kg|g|gm|gms)?$/)

  if (!match) {
    throw new Error('Invoice line weight is invalid')
  }

  const value = Number(match[1]).toString()
  const rawUnit = match[2] ?? 'none'

  if (rawUnit === 'kg') return `${value}kg`
  if (rawUnit === 'none') return value
  return `${value}gms`
}

function toItemWeightKey(itemId: string, weightLabel: string) {
  return `${itemId}::${weightLabel}`
}

function normalizeInvoiceLines(lines: InvoiceLineInput[]): InvoiceLineInput[] {
  return lines.map((line) => ({
    ...line,
    weightLabel: normalizeWeightLabel(line.weightLabel),
    quantity: Number(line.quantity),
    unitPrice: Number(line.unitPrice),
  }))
}

function validateInvoiceInput(input: CreateInvoiceInput): void {
  if (input.invoice.customerName.trim().length === 0) {
    throw new Error('Customer name is required')
  }

  if (input.lines.length === 0) {
    throw new Error('At least one invoice line is required')
  }

  for (const line of input.lines) {
    if (line.quantity <= 0) {
      throw new Error('Invoice line quantity must be greater than 0')
    }
    if (!Number.isInteger(line.quantity)) {
      throw new Error('Invoice line quantity must be an integer')
    }

    if (line.unitPrice < 0) {
      throw new Error('Invoice line unit price cannot be negative')
    }
    if (!Number.isInteger(line.unitPrice)) {
      throw new Error('Invoice line unit price must be an integer')
    }

    if (!line.weightLabel.trim()) {
      throw new Error('Invoice line weight is required')
    }
  }
}

async function ensureInvoiceItemsExist(
  lines: InvoiceLineInput[],
): Promise<void> {
  const itemIds = [...new Set(lines.map((line) => line.itemId))]
  const itemCount = await db.items.where('id').anyOf(itemIds).count()

  if (itemCount !== itemIds.length) {
    throw new Error('One or more invoice items do not exist in catalog')
  }
}

function buildWeightedBuyingCostByItemWeight(
  stockEntries: StockEntry[],
): Map<string, number> {
  const weightedTotals = new Map<
    string,
    { totalCost: number; totalQty: number }
  >()

  for (const entry of stockEntries) {
    if (!entry.packLabel) continue

    const key = toItemWeightKey(
      entry.itemId,
      normalizeWeightLabel(entry.packLabel),
    )
    const current = weightedTotals.get(key) ?? { totalCost: 0, totalQty: 0 }

    current.totalCost += entry.buyingRate * entry.quantity
    current.totalQty += entry.quantity
    weightedTotals.set(key, current)
  }

  const result = new Map<string, number>()
  for (const [key, totals] of weightedTotals.entries()) {
    result.set(
      key,
      totals.totalQty > 0 ? totals.totalCost / totals.totalQty : 0,
    )
  }

  return result
}

function validateStockAvailability(
  lines: InvoiceLineInput[],
  stockEntries: StockEntry[],
  existingInvoiceLines: InvoiceLine[],
): void {
  const availableByItemWeight = new Map<string, number>()

  for (const entry of stockEntries) {
    if (!entry.packLabel) continue
    const key = toItemWeightKey(
      entry.itemId,
      normalizeWeightLabel(entry.packLabel),
    )
    availableByItemWeight.set(
      key,
      (availableByItemWeight.get(key) ?? 0) + entry.quantity,
    )
  }

  for (const line of existingInvoiceLines) {
    if (!line.weightLabel) continue
    const key = toItemWeightKey(
      line.itemId,
      normalizeWeightLabel(line.weightLabel),
    )
    availableByItemWeight.set(
      key,
      (availableByItemWeight.get(key) ?? 0) - line.quantity,
    )
  }

  const requestedByItemWeight = new Map<string, number>()
  for (const line of lines) {
    const key = toItemWeightKey(line.itemId, line.weightLabel)
    requestedByItemWeight.set(
      key,
      (requestedByItemWeight.get(key) ?? 0) + line.quantity,
    )
  }

  for (const [key, requestedQty] of requestedByItemWeight.entries()) {
    const availableQty = availableByItemWeight.get(key) ?? 0
    if (requestedQty > availableQty) {
      const [itemId, weightLabel] = key.split('::')
      throw new Error(
        `Insufficient stock for item ${itemId} at ${weightLabel}: requested ${requestedQty}, available ${availableQty}`,
      )
    }
  }
}

export function useInvoices() {
  const invoices = useLiveQuery(
    async () =>
      db.invoices
        .toArray()
        .then((rows) =>
          rows
            .filter((inv) => !inv._deleted)
            .sort((a, b) => b.date.localeCompare(a.date)),
        ),
    [],
  )

  const invoiceLines = useLiveQuery(async () => {
    const all = await db.invoiceLines.toArray()
    return all.filter((line) => !line._deleted)
  }, [])

  const getInvoiceById = async (
    invoiceId: string,
  ): Promise<{ invoice: Invoice; lines: InvoiceLine[] } | undefined> => {
    const invoice = await db.invoices.get(invoiceId)

    if (!invoice) {
      return undefined
    }

    const lines = await db.invoiceLines
      .where('invoiceId')
      .equals(invoiceId)
      .toArray()
    return { invoice, lines }
  }

  const createInvoice = async (
    input: CreateInvoiceInput,
  ): Promise<CreatedInvoice> => {
    const normalizedLines = normalizeInvoiceLines(input.lines)
    validateInvoiceInput({ ...input, lines: normalizedLines })
    await ensureInvoiceItemsExist(normalizedLines)

    return db.transaction(
      'rw',
      [db.invoices, db.invoiceLines, db.items, db.stockEntries, db.syncQueue],
      async (): Promise<CreatedInvoice> => {
        const [stockEntries, existingInvoiceLines] = await Promise.all([
          db.stockEntries.toArray(),
          db.invoiceLines.toArray(),
        ])

        validateStockAvailability(
          normalizedLines,
          stockEntries,
          existingInvoiceLines,
        )
        const buyingCostByItemWeight =
          buildWeightedBuyingCostByItemWeight(stockEntries)

        const date = input.invoice.date ?? new Date().toISOString()
        const existingNumbers = (await db.invoices.toArray()).map(
          (invoice) => invoice.invoiceNumber,
        )
        const invoiceNumber = generateNextInvoiceNumber(existingNumbers, date)
        const lineItemsTotal = normalizedLines.reduce(
          (sum, line) => sum + line.quantity * line.unitPrice,
          0,
        )
        const deliveryCharge = Math.max(
          Math.round(input.invoice.deliveryCharge ?? 0),
          0,
        )
        const totalAmount = lineItemsTotal + deliveryCharge
        const invoiceId = crypto.randomUUID()
        const createdAt = new Date().toISOString()

        const invoice: Invoice = {
          id: invoiceId,
          invoiceNumber,
          customerName: input.invoice.customerName.trim(),
          customerPhone: input.invoice.customerPhone?.trim() || undefined,
          specialRequest: input.invoice.specialRequest?.trim() || undefined,
          date,
          paymentMethod: input.invoice.paymentMethod,
          deliveryCharge: deliveryCharge || undefined,
          totalAmount,
          createdAt,
        }

        const lines: InvoiceLine[] = normalizedLines.map((line) => {
          const subtotal = line.quantity * line.unitPrice
          const itemWeightKey = toItemWeightKey(line.itemId, line.weightLabel)
          const unitBuyingCostAtSale =
            buyingCostByItemWeight.get(itemWeightKey) ?? 0

          return {
            id: crypto.randomUUID(),
            invoiceId,
            itemId: line.itemId,
            weightLabel: line.weightLabel,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            isPriceModified: line.isPriceModified ?? false,
            subtotal,
            unitBuyingCostAtSale,
            totalCostAtSale: unitBuyingCostAtSale * line.quantity,
            costMethod: 'WEIGHTED_AVG',
          }
        })

        await db.invoices.add(invoice)
        await db.invoiceLines.bulkAdd(lines)

        await logSyncChanges([
          { tableName: 'invoices', recordId: invoice.id, operation: 'create' },
          ...lines.map((line) => ({
            tableName: 'invoiceLines' as const,
            recordId: line.id,
            operation: 'create' as const,
          })),
        ])
        return { invoice, lines }
      },
    )
  }

  return {
    invoices: invoices ?? [],
    invoiceLines: invoiceLines ?? [],
    isLoading: invoices === undefined || invoiceLines === undefined,
    createInvoice,
    getInvoiceById,
  }
}
