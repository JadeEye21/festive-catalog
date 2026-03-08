import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'

import { useSearch } from '@/hooks/useSearch'
import { cn } from '@/lib/utils'

import { SearchBar } from './SearchBar'

export interface SelectableItem {
  id: string
  name: string
  aliases?: string[]
  category?: string
  unit?: string
}

interface ItemSelectorProps {
  items: SelectableItem[]
  onSelect: (item: SelectableItem) => void
  onAddNew?: () => void
  selectedItemId?: string
  emptyMessage?: string
  className?: string
}

export function ItemSelector({
  items,
  onSelect,
  onAddNew,
  selectedItemId,
  emptyMessage = 'No items found.',
  className,
}: ItemSelectorProps) {
  const [query, setQuery] = useState('')
  const { results } = useSearch(items, query, 300)

  const visibleItems = useMemo(() => results, [results])

  return (
    <div
      className={cn(
        'space-y-3 rounded-xl border bg-card p-3 shadow-sm',
        className,
      )}
    >
      <SearchBar onChange={setQuery} value={query} />

      <ul className="max-h-72 space-y-2 overflow-auto">
        {visibleItems.map((item) => {
          const isSelected = item.id === selectedItemId

          return (
            <li key={item.id}>
              <button
                className={cn(
                  'flex min-h-12 w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors',
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                    : 'hover:bg-muted',
                )}
                onClick={() => onSelect(item)}
                type="button"
              >
                <span className="text-base font-semibold text-foreground">
                  {item.name}
                </span>
                <span className="text-sm text-muted-foreground">
                  {[item.category, item.unit].filter(Boolean).join(' • ')}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {visibleItems.length === 0 ? (
        <p className="rounded-lg border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      ) : null}

      {onAddNew ? (
        <button
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-base font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
          onClick={onAddNew}
          type="button"
        >
          <Plus className="size-5" />
          Add new item
        </button>
      ) : null}
    </div>
  )
}
