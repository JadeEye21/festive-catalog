import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  EmptyState,
  PageHeader,
  SearchBar,
  useToast,
} from '@/components/shared'
import { Button } from '@/components/ui/button'
import { db } from '@/db/database'
import { useItems } from '@/hooks/useItems'
import { useSearch } from '@/hooks/useSearch'
import { useSellingPrices } from '@/hooks/useSellingPrices'

type PriceSortOption = 'name' | 'category' | 'price-asc' | 'price-desc'

interface PriceRow {
  id: string
  itemId: string
  packLabel?: string
  packDisplay: string
}

interface PriceCard {
  itemId: string
  itemName: string
  itemCategory?: string
  photoDataUrl?: string
  rows: PriceRow[]
}

export function PricesScreen() {
  const { items, isLoading: isItemsLoading } = useItems()
  const {
    sellingPrices,
    latestSellingPriceByItemPack,
    normalizePackLabel,
    priceKey,
    isLoading: isPricesLoading,
    setSellingPrice,
  } = useSellingPrices()
  const stockEntries = useLiveQuery(
    () => db.stockEntries.toArray().then((r) => r.filter((x) => !x._deleted)),
    [],
  )
  const { showToast } = useToast()

  const latestBuyingPriceByItemPack = useMemo(() => {
    const map = new Map<string, number>()
    for (const entry of stockEntries ?? []) {
      const normalized = normalizePackLabel(entry.packLabel)
      const key = priceKey(entry.itemId, normalized)
      map.set(key, entry.buyingRate)
    }
    return map
  }, [stockEntries, normalizePackLabel, priceKey])

  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({})
  const [savingRowId, setSavingRowId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState<PriceSortOption>('name')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set())

  const { results: searchedItems } = useSearch(items, query, 250)

  const isLoading =
    isItemsLoading || isPricesLoading || stockEntries === undefined

  const categoryOptions = useMemo(() => {
    const categories = new Set(
      items
        .map((item) => item.category?.trim())
        .filter((value): value is string => !!value),
    )
    return [...categories].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' }),
    )
  }, [items])

  const priceCards = useMemo<PriceCard[]>(() => {
    const rowsByItem = new Map<string, PriceRow[]>()
    const seen = new Set<string>()
    const filteredItems = searchedItems.filter((item) => {
      if (categoryFilter === 'all') return true
      return (
        (item.category ?? '').toLowerCase() === categoryFilter.toLowerCase()
      )
    })

    const itemMap = new Map(filteredItems.map((item) => [item.id, item]))
    const packLabelsByItem = new Map<string, Set<string>>()

    for (const entry of stockEntries ?? []) {
      if (!itemMap.has(entry.itemId)) continue
      const normalizedPackLabel = normalizePackLabel(entry.packLabel)
      if (!normalizedPackLabel) continue
      const current = packLabelsByItem.get(entry.itemId) ?? new Set<string>()
      current.add(normalizedPackLabel)
      packLabelsByItem.set(entry.itemId, current)
    }

    for (const price of sellingPrices) {
      if (!itemMap.has(price.itemId)) continue
      const normalizedPackLabel = normalizePackLabel(price.packLabel)
      if (!normalizedPackLabel) continue
      const current = packLabelsByItem.get(price.itemId) ?? new Set<string>()
      current.add(normalizedPackLabel)
      packLabelsByItem.set(price.itemId, current)
    }

    for (const item of filteredItems) {
      const packs = [
        ...(packLabelsByItem.get(item.id) ?? new Set<string>()),
      ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      const defaultKey = priceKey(item.id)
      const hasDefaultPrice = latestSellingPriceByItemPack.has(defaultKey)

      if (packs.length === 0 || hasDefaultPrice) {
        const rowId = `${item.id}::__default`
        seen.add(rowId)
        const current = rowsByItem.get(item.id) ?? []
        current.push({
          id: rowId,
          itemId: item.id,
          packLabel: undefined,
          packDisplay: 'Default',
        })
        rowsByItem.set(item.id, current)
      }

      for (const packLabel of packs) {
        const rowId = `${item.id}::${packLabel}`
        if (seen.has(rowId)) continue
        seen.add(rowId)
        const current = rowsByItem.get(item.id) ?? []
        current.push({
          id: rowId,
          itemId: item.id,
          packLabel,
          packDisplay: packLabel,
        })
        rowsByItem.set(item.id, current)
      }
    }

    const cards: PriceCard[] = filteredItems.map((item) => ({
      itemId: item.id,
      itemName: item.name,
      itemCategory: item.category,
      photoDataUrl: item.photoDataUrl,
      rows: (rowsByItem.get(item.id) ?? []).sort((a, b) =>
        a.packDisplay.localeCompare(b.packDisplay, undefined, {
          numeric: true,
        }),
      ),
    }))

    return cards.sort((a, b) => {
      if (sortBy === 'name') {
        return a.itemName.localeCompare(b.itemName, undefined, {
          sensitivity: 'base',
        })
      }

      if (sortBy === 'category') {
        const byCategory = (a.itemCategory ?? '').localeCompare(
          b.itemCategory ?? '',
          undefined,
          {
            sensitivity: 'base',
          },
        )
        if (byCategory !== 0) return byCategory
        return a.itemName.localeCompare(b.itemName, undefined, {
          sensitivity: 'base',
        })
      }

      const aPrice =
        Math.min(
          ...a.rows.map(
            (row) =>
              latestSellingPriceByItemPack.get(
                priceKey(row.itemId, row.packLabel),
              )?.sellingPrice ?? 0,
          ),
        ) || 0
      const bPrice =
        Math.min(
          ...b.rows.map(
            (row) =>
              latestSellingPriceByItemPack.get(
                priceKey(row.itemId, row.packLabel),
              )?.sellingPrice ?? 0,
          ),
        ) || 0

      if (sortBy === 'price-asc') return aPrice - bPrice
      return bPrice - aPrice
    })
  }, [
    categoryFilter,
    latestSellingPriceByItemPack,
    normalizePackLabel,
    priceKey,
    searchedItems,
    sellingPrices,
    sortBy,
    stockEntries,
  ])

  const getDisplayPrice = (row: PriceRow) => {
    const key = priceKey(row.itemId, row.packLabel)
    const draftValue = draftPrices[key]
    if (draftValue !== undefined) {
      return draftValue
    }
    const stored = latestSellingPriceByItemPack.get(key)?.sellingPrice ?? 0
    return String(stored)
  }

  const updatePrice = async (row: PriceRow) => {
    const key = priceKey(row.itemId, row.packLabel)
    const rawValue = getDisplayPrice(row).trim()
    const parsedValue = Number(rawValue)

    if (!rawValue.length || !Number.isFinite(parsedValue) || parsedValue < 0) {
      showToast('Enter a valid selling price (0 or more).', 'warning')
      return
    }

    setSavingRowId(row.id)

    try {
      await setSellingPrice({
        itemId: row.itemId,
        packLabel: row.packLabel,
        sellingPrice: parsedValue,
      })

      setDraftPrices((current) => {
        const next = { ...current }
        delete next[key]
        return next
      })

      showToast('Selling price updated.', 'success')
    } catch {
      showToast('Could not update selling price.', 'error')
    } finally {
      setSavingRowId(null)
    }
  }

  return (
    <section className="space-y-4">
      <PageHeader
        className="flex-nowrap"
        title="Price Management"
        subtitle="Update selling price for catalog items."
        subtitleClassName="max-w-[62vw] truncate md:max-w-none md:whitespace-normal"
        action={
          <Button
            className="md:hidden"
            onClick={() => setIsSearchOpen((current) => !current)}
            size="sm"
            type="button"
            variant="outline"
          >
            <Search className="size-4" />
          </Button>
        }
      />

      {(isSearchOpen || query.length > 0) && (
        <div className="md:hidden">
          <SearchBar onChange={setQuery} value={query} />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 md:hidden">
        <select
          className="h-10 rounded-xl border bg-card px-2 text-xs"
          onChange={(event) => setCategoryFilter(event.target.value)}
          value={categoryFilter}
        >
          <option value="all">Cat: All</option>
          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select
          className="h-10 rounded-xl border bg-card px-2 text-xs"
          onChange={(event) => setSortBy(event.target.value as PriceSortOption)}
          value={sortBy}
        >
          <option value="name">Sort: Name</option>
          <option value="category">Sort: Cat</option>
          <option value="price-asc">Sort: Rs low</option>
          <option value="price-desc">Sort: Rs high</option>
        </select>
      </div>

      <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_150px_180px] md:gap-2">
        <SearchBar onChange={setQuery} value={query} />
        <select
          className="h-12 rounded-xl border bg-card px-3 text-base"
          onChange={(event) => setCategoryFilter(event.target.value)}
          value={categoryFilter}
        >
          <option value="all">Category: All</option>
          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select
          className="h-12 rounded-xl border bg-card px-3 text-base"
          onChange={(event) => setSortBy(event.target.value as PriceSortOption)}
          value={sortBy}
        >
          <option value="name">Sort: Name</option>
          <option value="category">Sort: Category</option>
          <option value="price-asc">Sort: Price low-high</option>
          <option value="price-desc">Sort: Price high-low</option>
        </select>
      </div>

      {isLoading ? (
        <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground shadow-sm">
          Loading prices...
        </div>
      ) : null}

      {!isLoading && items.length === 0 ? (
        <EmptyState
          title="No catalog items yet"
          description="Add items in Catalog first to update selling prices."
        />
      ) : null}

      {!isLoading && items.length > 0 && priceCards.length === 0 ? (
        <EmptyState
          title="No items found"
          description="Try changing search text or category filter."
        />
      ) : null}

      {!isLoading && priceCards.length > 0 ? (
        <ul className="space-y-2">
          {priceCards.map((card) => {
            return (
              <li
                className="rounded-xl border bg-card p-3 shadow-sm"
                key={card.itemId}
              >
                <div className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-2">
                  <div>
                    {card.photoDataUrl ? (
                      <img
                        alt={`${card.itemName} item`}
                        className="size-[44px] rounded-lg border object-cover"
                        decoding="async"
                        loading="lazy"
                        src={card.photoDataUrl}
                      />
                    ) : (
                      <div className="size-[44px] rounded-lg border bg-muted" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-foreground">
                      {card.itemName}
                    </h3>
                    <p className="truncate text-xs text-muted-foreground">
                      {card.itemCategory ?? 'Uncategorized'}
                      {card.rows.length > 1
                        ? ` · ${card.rows.length} sizes`
                        : ''}
                    </p>
                  </div>

                  {card.rows.length > 1 ? (
                    <button
                      className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
                      onClick={() =>
                        setExpandedCards((prev) => {
                          const next = new Set(prev)
                          if (next.has(card.itemId)) next.delete(card.itemId)
                          else next.add(card.itemId)
                          return next
                        })
                      }
                      type="button"
                    >
                      {expandedCards.has(card.itemId) ? (
                        <ChevronUp className="size-4" />
                      ) : (
                        <ChevronDown className="size-4" />
                      )}
                    </button>
                  ) : null}
                </div>

                <div className="mt-2 space-y-2">
                  {(card.rows.length <= 1 || expandedCards.has(card.itemId)
                    ? card.rows
                    : card.rows.slice(0, 1)
                  ).map((row) => {
                    const isSaving = savingRowId === row.id

                    const buyKey = priceKey(row.itemId, row.packLabel)
                    const buyingPrice = latestBuyingPriceByItemPack.get(buyKey)
                    const currentSellPrice = Number(getDisplayPrice(row)) || 0
                    const margin =
                      buyingPrice && buyingPrice > 0
                        ? Math.round(
                            ((currentSellPrice - buyingPrice) / buyingPrice) *
                              100,
                          )
                        : null

                    return (
                      <div key={row.id}>
                        <div className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-1.5">
                          <span className="truncate text-xs font-medium text-muted-foreground">
                            {row.packDisplay}
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="text-sm font-semibold text-muted-foreground">
                              ₹
                            </span>
                            <input
                              className="h-9 min-w-0 flex-1 rounded-lg border bg-background px-2 text-sm font-semibold"
                              enterKeyHint="send"
                              min={0}
                              onChange={(event) =>
                                setDraftPrices((current) => ({
                                  ...current,
                                  [priceKey(row.itemId, row.packLabel)]:
                                    event.target.value,
                                }))
                              }
                              onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                  event.preventDefault()
                                  event.currentTarget.blur()
                                  void updatePrice(row)
                                }
                              }}
                              step="0.01"
                              type="number"
                              value={getDisplayPrice(row)}
                            />
                          </div>
                          <Button
                            className="h-9 px-2 text-xs"
                            disabled={isSaving}
                            onClick={() => void updatePrice(row)}
                            size="sm"
                            type="button"
                          >
                            {isSaving ? '...' : 'Save'}
                          </Button>
                        </div>
                        {buyingPrice ? (
                          <div className="mt-0.5 pl-[64px] text-[10px] text-muted-foreground">
                            Cost ₹{buyingPrice}
                            {margin !== null ? (
                              <span
                                className={
                                  margin >= 0
                                    ? ' ml-1.5 text-emerald-600 dark:text-emerald-400'
                                    : ' ml-1.5 text-red-600 dark:text-red-400'
                                }
                              >
                                · {margin}%
                              </span>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}
