import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '@/db/database'
import { logSyncChange, logSyncChanges } from '@/db/syncQueue'
import type { SellingPrice, SellingPriceInput } from '@/types/models'

function normalizePackLabel(rawPackLabel?: string): string | undefined {
  if (!rawPackLabel?.trim()) return undefined

  const normalized = rawPackLabel.trim().toLowerCase().replace(/\s+/g, '')
  const match = normalized.match(/^(\d+(?:\.\d+)?)(kg|g|gm|gms)?$/)

  if (!match) {
    return normalized
  }

  const value = Number(match[1]).toString()
  const rawUnit = match[2] ?? 'none'

  if (rawUnit === 'kg') return `${value}kg`
  if (rawUnit === 'none') return value
  return `${value}gms`
}

function priceKey(itemId: string, packLabel?: string) {
  return `${itemId}::${packLabel ?? '__default'}`
}

export function useSellingPrices() {
  const sellingPrices = useLiveQuery(async () => {
    const all = await db.sellingPrices.toArray()
    return all.filter((price) => !price._deleted)
  }, [])

  const setSellingPrice = async (
    input: SellingPriceInput,
  ): Promise<SellingPrice> => {
    if (input.sellingPrice < 0) {
      throw new Error('Selling price cannot be negative')
    }

    const sellingPrice: SellingPrice = {
      id: crypto.randomUUID(),
      itemId: input.itemId,
      packLabel: normalizePackLabel(input.packLabel),
      sellingPrice: input.sellingPrice,
      effectiveFrom: input.effectiveFrom ?? new Date().toISOString(),
    }

    await db.sellingPrices.add(sellingPrice)
    await logSyncChange('sellingPrices', sellingPrice.id, 'create')
    return sellingPrice
  }

  const bulkSetSellingPrices = async (
    inputs: SellingPriceInput[],
  ): Promise<SellingPrice[]> => {
    if (inputs.length === 0) {
      return []
    }

    const now = new Date().toISOString()
    const records = inputs.map((input) => {
      if (input.sellingPrice < 0) {
        throw new Error('Selling price cannot be negative')
      }

      return {
        id: crypto.randomUUID(),
        itemId: input.itemId,
        packLabel: normalizePackLabel(input.packLabel),
        sellingPrice: input.sellingPrice,
        effectiveFrom: input.effectiveFrom ?? now,
      } satisfies SellingPrice
    })

    await db.sellingPrices.bulkAdd(records)
    await logSyncChanges(
      records.map((r) => ({
        tableName: 'sellingPrices' as const,
        recordId: r.id,
        operation: 'create' as const,
      })),
    )
    return records
  }

  const getLatestSellingPriceByItemId = async (
    itemId: string,
  ): Promise<SellingPrice | undefined> => {
    const prices = await db.sellingPrices
      .where('itemId')
      .equals(itemId)
      .toArray()

    if (prices.length === 0) {
      return undefined
    }

    const itemLevelOnly = prices.filter((price) => !price.packLabel)
    if (itemLevelOnly.length === 0) {
      return undefined
    }

    return itemLevelOnly
      .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))
      .at(-1)
  }

  const getLatestSellingPrice = async (
    itemId: string,
    packLabel?: string,
  ): Promise<SellingPrice | undefined> => {
    const normalizedPackLabel = normalizePackLabel(packLabel)
    const prices = await db.sellingPrices
      .where('itemId')
      .equals(itemId)
      .toArray()

    if (prices.length === 0) {
      return undefined
    }

    const byPack = normalizedPackLabel
      ? prices.filter((price) => price.packLabel === normalizedPackLabel)
      : []
    if (byPack.length > 0) {
      return byPack
        .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))
        .at(-1)
    }

    const itemLevel = prices.filter((price) => !price.packLabel)
    return itemLevel
      .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))
      .at(-1)
  }

  const latestSellingPriceByItemPack = (sellingPrices ?? []).reduce(
    (acc, price) => {
      const key = priceKey(price.itemId, normalizePackLabel(price.packLabel))
      const current = acc.get(key)
      if (!current || price.effectiveFrom > current.effectiveFrom) {
        acc.set(key, price)
      }
      return acc
    },
    new Map<string, SellingPrice>(),
  )

  return {
    sellingPrices: sellingPrices ?? [],
    latestSellingPriceByItemPack,
    normalizePackLabel,
    priceKey,
    isLoading: sellingPrices === undefined,
    setSellingPrice,
    bulkSetSellingPrices,
    getLatestSellingPriceByItemId,
    getLatestSellingPrice,
  }
}
