import { Pencil, Plus, Tag, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  SearchBar,
  useToast,
} from '@/components/shared'
import { Button } from '@/components/ui/button'
import { useItems } from '@/hooks/useItems'
import { useSearch } from '@/hooks/useSearch'
import type { Item, ItemInput } from '@/types/models'

const DEFAULT_UNIT = 'pcs'
const unitOptions = ['pcs', 'kg', 'grams', 'liters', 'packets', 'boxes']

interface ItemFormState {
  name: string
  aliases: string
  category: string
  unit: string
}

const emptyFormState: ItemFormState = {
  name: '',
  aliases: '',
  category: '',
  unit: DEFAULT_UNIT,
}

function toFormState(item: Item): ItemFormState {
  return {
    name: item.name,
    aliases: item.aliases.join(', '),
    category: item.category ?? '',
    unit: item.unit,
  }
}

function toItemInput(formState: ItemFormState): ItemInput {
  return {
    name: formState.name,
    aliases: formState.aliases
      .split(',')
      .map((alias) => alias.trim())
      .filter(Boolean),
    category: formState.category.trim() || undefined,
    unit: formState.unit.trim(),
  }
}

export function CatalogScreen() {
  const { items, isLoading, addItem, updateItem, deleteItem } = useItems()
  const { showToast } = useToast()

  const [query, setQuery] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [formState, setFormState] = useState<ItemFormState>(emptyFormState)
  const [itemPendingDelete, setItemPendingDelete] = useState<Item | null>(null)

  const { results } = useSearch(items, query, 300)
  const hasItems = items.length > 0

  const editingItem = useMemo(
    () => items.find((item) => item.id === editingItemId) ?? null,
    [items, editingItemId],
  )

  const openAddForm = () => {
    setEditingItemId(null)
    setFormState(emptyFormState)
    setIsFormOpen(true)
  }

  const openEditForm = (item: Item) => {
    setEditingItemId(item.id)
    setFormState(toFormState(item))
    setIsFormOpen(true)
  }

  const closeForm = () => {
    if (isSaving) return
    setIsFormOpen(false)
    setEditingItemId(null)
    setFormState(emptyFormState)
  }

  const handleChange = (field: keyof ItemFormState, value: string) => {
    setFormState((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!formState.name.trim()) {
      showToast('Item name is required.', 'warning')
      return
    }

    if (!formState.unit.trim()) {
      showToast('Unit is required.', 'warning')
      return
    }

    setIsSaving(true)

    try {
      const payload = toItemInput(formState)

      if (editingItemId) {
        await updateItem(editingItemId, payload)
        showToast('Item updated successfully.', 'success')
      } else {
        await addItem(payload)
        showToast('Item added successfully.', 'success')
      }

      closeForm()
    } catch {
      showToast('Could not save item. Please try again.', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!itemPendingDelete) return

    try {
      await deleteItem(itemPendingDelete.id)
      showToast('Item deleted successfully.', 'success')
    } catch {
      showToast('Could not delete item. Please try again.', 'error')
    } finally {
      setItemPendingDelete(null)
    }
  }

  return (
    <section className="space-y-4">
      <PageHeader
        action={
          <Button onClick={openAddForm} type="button">
            <Plus className="mr-1 size-4" />
            Add Item
          </Button>
        }
        subtitle="Add, search, edit, and delete catalog items."
        title="Item Catalog"
      />

      <SearchBar onChange={setQuery} value={query} />

      {isFormOpen ? (
        <section className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-foreground">
            {editingItem ? 'Edit Item' : 'Add Item'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Use aliases for alternate spellings (example: dupata, duppata).
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">
                Item name *
              </span>
              <input
                className="h-12 w-full rounded-lg border bg-background px-3 text-base"
                onChange={(event) => handleChange('name', event.target.value)}
                placeholder="Example: Bhajni Chakli"
                type="text"
                value={formState.name}
              />
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">
                Unit *
              </span>
              <select
                className="h-12 w-full rounded-lg border bg-background px-3 text-base"
                onChange={(event) => handleChange('unit', event.target.value)}
                value={formState.unit}
              >
                {unitOptions.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-sm font-medium text-foreground">
                Category
              </span>
              <input
                className="h-12 w-full rounded-lg border bg-background px-3 text-base"
                onChange={(event) =>
                  handleChange('category', event.target.value)
                }
                placeholder="Example: Sweets"
                type="text"
                value={formState.category}
              />
            </label>

            <label className="space-y-1 md:col-span-2">
              <span className="text-sm font-medium text-foreground">
                Aliases
              </span>
              <input
                className="h-12 w-full rounded-lg border bg-background px-3 text-base"
                onChange={(event) =>
                  handleChange('aliases', event.target.value)
                }
                placeholder="Comma separated spellings"
                type="text"
                value={formState.aliases}
              />
            </label>
          </div>

          <div className="mt-4 flex gap-2">
            <Button disabled={isSaving} onClick={handleSubmit} type="button">
              {isSaving
                ? 'Saving...'
                : editingItem
                  ? 'Update Item'
                  : 'Save Item'}
            </Button>
            <Button
              disabled={isSaving}
              onClick={closeForm}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
          </div>
        </section>
      ) : null}

      {isLoading ? (
        <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground shadow-sm">
          Loading items...
        </div>
      ) : null}

      {!isLoading && !hasItems ? (
        <EmptyState
          action={
            <Button onClick={openAddForm} type="button">
              <Plus className="mr-1 size-4" />
              Add your first item
            </Button>
          }
          description="Create your catalog first. You can add aliases for Hinglish spellings."
          icon={<Tag className="size-6" />}
          title="No items in catalog yet"
        />
      ) : null}

      {!isLoading && hasItems ? (
        <ul className="space-y-3">
          {results.map((item) => (
            <li
              className="rounded-xl border bg-card p-4 shadow-sm"
              key={item.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[item.category, item.unit].filter(Boolean).join(' • ')}
                  </p>
                  {item.aliases.length ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Aliases: {item.aliases.join(', ')}
                    </p>
                  ) : null}
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => openEditForm(item)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Pencil className="mr-1 size-3.5" />
                    Edit
                  </Button>
                  <Button
                    onClick={() => setItemPendingDelete(item)}
                    size="sm"
                    type="button"
                    variant="destructive"
                  >
                    <Trash2 className="mr-1 size-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <ConfirmDialog
        cancelLabel="Keep item"
        confirmLabel="Delete item"
        confirmVariant="danger"
        message={`Delete "${itemPendingDelete?.name ?? ''}" from catalog?`}
        onCancel={() => setItemPendingDelete(null)}
        onConfirm={confirmDelete}
        open={Boolean(itemPendingDelete)}
        title="Delete item"
      />
    </section>
  )
}
