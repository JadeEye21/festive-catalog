import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '@/db/database'
import { logSyncChange } from '@/db/syncQueue'
import type { StockEntry, StockEntryInput } from '@/types/models'

function sumByItemId<T extends { itemId: string; quantity: number }>(
  records: T[],
): Map<string, number> {
  const totals = new Map<string, number>()

  for (const record of records) {
    const currentTotal = totals.get(record.itemId) ?? 0
    totals.set(record.itemId, currentTotal + record.quantity)
  }

  return totals
}

export function useStock() {
  const stockEntries = useLiveQuery(async () => {
    const all = await db.stockEntries.toArray()
    return all.filter((entry) => !entry._deleted)
  }, [])

  const addStockEntry = async (input: StockEntryInput): Promise<StockEntry> => {
    if (input.buyingRate <= 0) {
      throw new Error('Buying rate must be greater than 0')
    }

    if (input.quantity <= 0) {
      throw new Error('Quantity must be greater than 0')
    }
    if (!Number.isInteger(input.quantity)) {
      throw new Error('Quantity must be a whole number')
    }

    if (!input.packLabel.trim()) {
      throw new Error('Pack size/label is required')
    }

    if (!input.supplierName.trim()) {
      throw new Error('Supplier name is required')
    }

    const stockEntry: StockEntry = {
      id: crypto.randomUUID(),
      itemId: input.itemId,
      buyingRate: input.buyingRate,
      quantity: input.quantity,
      packLabel: input.packLabel.trim(),
      purchasePaymentMethod: input.purchasePaymentMethod,
      supplierName: input.supplierName.trim(),
      dateAdded: input.dateAdded ?? new Date().toISOString(),
      notes: input.notes?.trim() || undefined,
    }

    await db.stockEntries.add(stockEntry)
    await logSyncChange('stockEntries', stockEntry.id, 'create')
    return stockEntry
  }

  const getStockEntriesByItemId = async (
    itemId: string,
  ): Promise<StockEntry[]> =>
    db.stockEntries.where('itemId').equals(itemId).sortBy('dateAdded')

  const getCurrentStockByItemId = async (itemId: string): Promise<number> => {
    const [entries, invoiceLines] = await Promise.all([
      db.stockEntries.where('itemId').equals(itemId).toArray(),
      db.invoiceLines.where('itemId').equals(itemId).toArray(),
    ])

    const totalAdded = entries.reduce((sum, entry) => sum + entry.quantity, 0)
    const totalSold = invoiceLines.reduce((sum, line) => sum + line.quantity, 0)

    return totalAdded - totalSold
  }

  const getStockSnapshot = async (): Promise<Map<string, number>> => {
    const [entries, invoiceLines] = await Promise.all([
      db.stockEntries.toArray(),
      db.invoiceLines.toArray(),
    ])

    const addedByItem = sumByItemId(entries)
    const soldByItem = sumByItemId(invoiceLines)
    const allItemIds = new Set([...addedByItem.keys(), ...soldByItem.keys()])
    const snapshot = new Map<string, number>()

    for (const itemId of allItemIds) {
      const added = addedByItem.get(itemId) ?? 0
      const sold = soldByItem.get(itemId) ?? 0
      snapshot.set(itemId, added - sold)
    }

    return snapshot
  }

  const getWeightedAverageBuyingRate = async (
    itemId: string,
  ): Promise<number> => {
    const entries = await db.stockEntries
      .where('itemId')
      .equals(itemId)
      .toArray()

    if (entries.length === 0) {
      return 0
    }

    const weightedTotal = entries.reduce(
      (sum, entry) => sum + entry.buyingRate * entry.quantity,
      0,
    )
    const totalQuantity = entries.reduce(
      (sum, entry) => sum + entry.quantity,
      0,
    )

    if (totalQuantity === 0) {
      return 0
    }

    return weightedTotal / totalQuantity
  }

  return {
    stockEntries: stockEntries ?? [],
    isLoading: stockEntries === undefined,
    addStockEntry,
    getStockEntriesByItemId,
    getCurrentStockByItemId,
    getStockSnapshot,
    getWeightedAverageBuyingRate,
  }
}
