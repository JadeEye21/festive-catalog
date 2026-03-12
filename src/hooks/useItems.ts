import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '@/db/database'
import { logSyncChange } from '@/db/syncQueue'
import { findDuplicateItem } from '@/lib/dedup'
import { generateSearchAliases } from '@/lib/searchAliases'
import type { Item, ItemInput } from '@/types/models'

const sortByName = (items: Item[]) =>
  [...items].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
  )

export function useItems() {
  const items = useLiveQuery(async () => {
    const allItems = await db.items.toArray()
    return sortByName(allItems.filter((item) => !item._deleted))
  }, [])

  const addItem = async (input: ItemInput): Promise<Item> => {
    const timestamp = new Date().toISOString()
    const name = input.name.trim()
    const unit = input.unit?.trim() || 'flexible'
    const photoDataUrl = input.photoDataUrl?.trim() || undefined
    const aliases = generateSearchAliases(name, input.aliases ?? [])

    const duplicate = await findDuplicateItem(name, aliases)
    if (duplicate) {
      throw new Error(
        `Item "${name}" already exists (matches "${duplicate}"). Use edit instead.`,
      )
    }

    const item: Item = {
      id: crypto.randomUUID(),
      name,
      aliases,
      category: input.category?.trim() || undefined,
      unit,
      photoDataUrl,
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    await db.items.add(item)
    await logSyncChange('items', item.id, 'create')
    return item
  }

  const updateItem = async (
    id: string,
    updates: Partial<Omit<Item, 'id' | 'createdAt'>>,
  ): Promise<void> => {
    const existing = await db.items.get(id)

    if (!existing) {
      throw new Error(`Item not found for id "${id}"`)
    }

    const nextName = updates.name?.trim() || existing.name
    const nextAliases = generateSearchAliases(nextName, updates.aliases ?? [])
    const nextUnit = updates.unit?.trim() || existing.unit || 'flexible'
    const nextPhotoDataUrl = Object.prototype.hasOwnProperty.call(
      updates,
      'photoDataUrl',
    )
      ? updates.photoDataUrl?.trim() || undefined
      : existing.photoDataUrl

    await db.items.update(id, {
      ...updates,
      name: nextName,
      aliases: nextAliases,
      unit: nextUnit,
      photoDataUrl: nextPhotoDataUrl,
      updatedAt: new Date().toISOString(),
    })
    await logSyncChange('items', id, 'update')
  }

  const deleteItem = async (id: string): Promise<void> => {
    await db.items.update(id, {
      _deleted: true,
      deletedAt: new Date().toISOString(),
    })
    await logSyncChange('items', id, 'delete')
  }

  const getItemById = async (id: string): Promise<Item | undefined> =>
    db.items.get(id)

  return {
    items: items ?? [],
    isLoading: items === undefined,
    addItem,
    updateItem,
    deleteItem,
    getItemById,
  }
}
