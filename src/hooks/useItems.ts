import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '@/db/database'
import type { Item, ItemInput } from '@/types/models'

const sortByName = (items: Item[]) =>
  [...items].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
  )

export function useItems() {
  const items = useLiveQuery(async () => {
    const allItems = await db.items.toArray()
    return sortByName(allItems)
  }, [])

  const addItem = async (input: ItemInput): Promise<Item> => {
    const timestamp = new Date().toISOString()
    const item: Item = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      aliases:
        input.aliases?.map((alias) => alias.trim()).filter(Boolean) ?? [],
      category: input.category?.trim() || undefined,
      unit: input.unit.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
    }

    await db.items.add(item)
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

    await db.items.update(id, {
      ...updates,
      updatedAt: new Date().toISOString(),
    })
  }

  const deleteItem = async (id: string): Promise<void> => {
    await db.items.delete(id)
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
