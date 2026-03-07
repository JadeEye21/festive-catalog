import { useMemo } from 'react'

import { type SearchableItem, searchItems } from '@/services/searchService'

import { useDebouncedValue } from './useDebouncedValue'

export function useSearch<T extends SearchableItem>(
  items: T[],
  query: string,
  debounceMs = 300,
) {
  const debouncedQuery = useDebouncedValue(query, debounceMs)

  const results = useMemo(
    () => searchItems(items, debouncedQuery),
    [items, debouncedQuery],
  )

  return {
    results,
    debouncedQuery: debouncedQuery.trim(),
    isQueryEmpty: debouncedQuery.trim().length === 0,
  }
}
