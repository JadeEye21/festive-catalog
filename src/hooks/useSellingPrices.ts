import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'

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

  const weightPricesByItem = useMemo(() => {
    const map = new Map<
      string,
      Array<{ grams: number; sellingPrice: number }>
    >()

    for (const [, price] of latestSellingPriceByItemPack) {
      const grams = packLabelToGrams(price.packLabel)
      if (grams === null || grams <= 0) continue

      const list = map.get(price.itemId) ?? []
      if (!list.some((e) => e.grams === grams)) {
        list.push({ grams, sellingPrice: price.sellingPrice })
      }
      map.set(price.itemId, list)
    }

    return map
  }, [latestSellingPriceByItemPack])

  const getWeightNormalizedPrice = (
    itemId: string,
    targetPackLabel: string,
  ): number | null => {
    const targetGrams = packLabelToGrams(targetPackLabel)
    if (targetGrams === null || targetGrams <= 0) return null

    const entries = weightPricesByItem.get(itemId)
    if (!entries || entries.length === 0) return null

    const closest = entries[0]
    const perGram = closest.sellingPrice / closest.grams
    return Math.round(perGram * targetGrams)
  }

  return {
    sellingPrices: sellingPrices ?? [],
    latestSellingPriceByItemPack,
    normalizePackLabel,
    priceKey,
    getWeightNormalizedPrice,
    isLoading: sellingPrices === undefined,
    setSellingPrice,
    bulkSetSellingPrices,
    getLatestSellingPriceByItemId,
    getLatestSellingPrice,
  }
}
