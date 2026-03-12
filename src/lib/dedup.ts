import { db } from '@/db/database'

export async function findDuplicateItem(
  name: string,
  aliases: string[],
  excludeId?: string,
): Promise<string | null> {
  const allItems = await db.items.toArray()
  const activeItems = allItems.filter(
    (item) => !item._deleted && item.id !== excludeId,
  )

  const normalizedName = name.trim().toLowerCase()
  const normalizedAliases = new Set(
    aliases.map((a) => a.trim().toLowerCase()).filter(Boolean),
  )
  normalizedAliases.add(normalizedName)

  for (const item of activeItems) {
    const existingName = item.name.trim().toLowerCase()
    if (normalizedAliases.has(existingName)) {
      return item.name
    }

    for (const alias of item.aliases) {
      if (normalizedAliases.has(alias.trim().toLowerCase())) {
        return item.name
      }
    }

    const existingAliases = new Set(
      item.aliases.map((a) => a.trim().toLowerCase()),
    )
    existingAliases.add(existingName)

    if (existingAliases.has(normalizedName)) {
      return item.name
    }
  }

  return null
}
