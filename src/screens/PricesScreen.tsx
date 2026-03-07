import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  EmptyState,
  PageHeader,
  SearchBar,
  useToast,
} from '@/components/shared'
import { Button } from '@/components/ui/button'
import { useItems } from '@/hooks/useItems'
import { useSearch } from '@/hooks/useSearch'
import { useSellingPrices } from '@/hooks/useSellingPrices'

type PriceSortOption = 'name' | 'category' | 'price-asc' | 'price-desc'

export function PricesScreen() {
  const { items, isLoading: isItemsLoading } = useItems()
  const {
    sellingPrices,
    isLoading: isPricesLoading,
    setSellingPrice,
  } = useSellingPrices()
  const { showToast } = useToast()

  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({})
  const [savingItemId, setSavingItemId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState<PriceSortOption>('name')
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const { results: searchedItems } = useSearch(items, query, 250)

  const latestSellingPriceByItemId = useMemo(() => {
    const latestMap = new Map<string, number>()
    const latestDateByItem = new Map<string, string>()

    for (const priceRecord of sellingPrices) {
      const previousDate = latestDateByItem.get(priceRecord.itemId)
      if (!previousDate || priceRecord.effectiveFrom > previousDate) {
        latestDateByItem.set(priceRecord.itemId, priceRecord.effectiveFrom)
        latestMap.set(priceRecord.itemId, priceRecord.sellingPrice)
      }
    }

    return latestMap
  }, [sellingPrices])

  const isLoading = isItemsLoading || isPricesLoading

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

  const visibleItems = useMemo(() => {
    const filtered = searchedItems.filter((item) => {
      if (categoryFilter === 'all') return true
      return (
        (item.category ?? '').toLowerCase() === categoryFilter.toLowerCase()
      )
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
      }

      if (sortBy === 'category') {
        return (a.category ?? '').localeCompare(b.category ?? '', undefined, {
          sensitivity: 'base',
        })
      }

      const aPrice = latestSellingPriceByItemId.get(a.id) ?? 0
      const bPrice = latestSellingPriceByItemId.get(b.id) ?? 0

      if (sortBy === 'price-asc') return aPrice - bPrice
      return bPrice - aPrice
    })
  }, [categoryFilter, latestSellingPriceByItemId, searchedItems, sortBy])

  const getDisplayPrice = (itemId: string) => {
    const draftValue = draftPrices[itemId]
    if (draftValue !== undefined) {
      return draftValue
    }
    return String(latestSellingPriceByItemId.get(itemId) ?? 0)
  }

  const updatePrice = async (itemId: string) => {
    const rawValue = getDisplayPrice(itemId).trim()
    const parsedValue = Number(rawValue)

    if (!rawValue.length || !Number.isFinite(parsedValue) || parsedValue < 0) {
      showToast('Enter a valid selling price (0 or more).', 'warning')
      return
    }

    setSavingItemId(itemId)

    try {
      await setSellingPrice({
        itemId,
        sellingPrice: parsedValue,
      })

      setDraftPrices((current) => {
        const next = { ...current }
        delete next[itemId]
        return next
      })

      showToast('Selling price updated.', 'success')
    } catch {
      showToast('Could not update selling price.', 'error')
    } finally {
      setSavingItemId(null)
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

      {!isLoading && items.length > 0 && visibleItems.length === 0 ? (
        <EmptyState
          title="No items found"
          description="Try changing search text or category filter."
        />
      ) : null}

      {!isLoading && visibleItems.length > 0 ? (
        <ul className="space-y-2">
          {visibleItems.map((item) => {
            const isSaving = savingItemId === item.id

            return (
              <li
                className="rounded-xl border bg-card p-3 shadow-sm"
                key={item.id}
              >
                <div className="grid grid-cols-[56px_minmax(0,1fr)] gap-2 sm:grid-cols-[56px_minmax(0,1fr)_minmax(220px,auto)] sm:items-center">
                  <div>
                    {item.photoDataUrl ? (
                      <img
                        alt={`${item.name} item`}
                        className="size-[56px] rounded-lg border object-cover"
                        src={item.photoDataUrl}
                      />
                    ) : (
                      <div className="size-[56px] rounded-lg border bg-muted" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-xl font-semibold text-foreground">
                      {item.name}
                    </h3>
                    <p className="truncate text-sm text-muted-foreground">
                      {item.category ?? 'Uncategorized'}
                    </p>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <div className="flex items-center gap-2">
                      <div className="text-lg font-semibold text-muted-foreground">
                        ₹
                      </div>
                      <input
                        className="h-10 min-w-0 flex-1 rounded-lg border bg-background px-3 text-base font-semibold"
                        enterKeyHint="send"
                        min={0}
                        onChange={(event) =>
                          setDraftPrices((current) => ({
                            ...current,
                            [item.id]: event.target.value,
                          }))
                        }
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            event.currentTarget.blur()
                            void updatePrice(item.id)
                          }
                        }}
                        step="0.01"
                        type="number"
                        value={getDisplayPrice(item.id)}
                      />
                      <Button
                        className="h-10 px-3 text-base"
                        disabled={isSaving}
                        onClick={() => void updatePrice(item.id)}
                        type="button"
                      >
                        {isSaving ? 'Updating...' : 'Update'}
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}
