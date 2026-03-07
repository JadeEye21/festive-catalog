import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '@/db/database'
import type { SellingPrice, SellingPriceInput } from '@/types/models'

export function useSellingPrices() {
  const sellingPrices = useLiveQuery(() => db.sellingPrices.toArray(), [])

  const setSellingPrice = async (
    input: SellingPriceInput,
  ): Promise<SellingPrice> => {
    if (input.sellingPrice <= 0) {
      throw new Error('Selling price must be greater than 0')
    }

    const sellingPrice: SellingPrice = {
      id: crypto.randomUUID(),
      itemId: input.itemId,
      sellingPrice: input.sellingPrice,
      effectiveFrom: input.effectiveFrom ?? new Date().toISOString(),
    }

    await db.sellingPrices.add(sellingPrice)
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
      if (input.sellingPrice <= 0) {
        throw new Error('Selling price must be greater than 0')
      }

      return {
        id: crypto.randomUUID(),
        itemId: input.itemId,
        sellingPrice: input.sellingPrice,
        effectiveFrom: input.effectiveFrom ?? now,
      } satisfies SellingPrice
    })

    await db.sellingPrices.bulkAdd(records)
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

    return prices
      .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))
      .at(-1)
  }

  return {
    sellingPrices: sellingPrices ?? [],
    isLoading: sellingPrices === undefined,
    setSellingPrice,
    bulkSetSellingPrices,
    getLatestSellingPriceByItemId,
  }
}
