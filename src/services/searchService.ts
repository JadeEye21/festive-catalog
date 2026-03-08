import Fuse, { type IFuseOptions } from 'fuse.js'

export interface SearchableItem {
  name: string
  aliases?: string[]
  category?: string
}

const DEFAULT_QUERY_MIN_LENGTH = 2

const fuseOptions: IFuseOptions<SearchableItem> = {
  keys: ['name', 'aliases', 'category'],
  threshold: 0.4,
  includeScore: true,
  minMatchCharLength: DEFAULT_QUERY_MIN_LENGTH,
  ignoreLocation: true,
}

const normalizeQuery = (query: string) => query.trim()

export function searchItems<T extends SearchableItem>(
  items: T[],
  query: string,
): T[] {
  const normalizedQuery = normalizeQuery(query)

  if (!normalizedQuery) {
    return items
  }

  if (normalizedQuery.length < DEFAULT_QUERY_MIN_LENGTH) {
    return items
  }

  const fuse = new Fuse(items, fuseOptions)
  return fuse.search(normalizedQuery).map((result) => result.item)
}
