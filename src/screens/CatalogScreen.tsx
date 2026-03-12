import { ImagePlus, Pencil, Plus, Tag, Trash2 } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'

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

const categoryOptions = ['sweet', 'savoury', 'dry fruits', 'special'] as const
const uncategorizedKey = 'uncategorized'

function normalizeCategory(value?: string) {
  const normalized = value?.trim().toLowerCase() ?? ''
  return normalized || uncategorizedKey
}

function getCategoryLabel(categoryKey: string) {
  if (categoryKey === uncategorizedKey) return 'Uncategorized'
  return categoryKey.replace(/\b\w/g, (char) => char.toUpperCase())
}

interface ItemFormState {
  name: string
  category: string
  photoDataUrl?: string
}

const emptyFormState: ItemFormState = {
  name: '',
  category: '',
  photoDataUrl: undefined,
}

function toFormState(item: Item): ItemFormState {
  const normalizedCategory = normalizeCategory(item.category)

  return {
    name: item.name,
    category: normalizedCategory === uncategorizedKey ? '' : normalizedCategory,
    photoDataUrl: item.photoDataUrl,
  }
}

function toItemInput(formState: ItemFormState): ItemInput {
  return {
    name: formState.name,
    category: formState.category.trim() || undefined,
    photoDataUrl: formState.photoDataUrl,
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

export function CatalogScreen() {
  const { items, isLoading, addItem, updateItem, deleteItem } = useItems()
  const { showToast } = useToast()

  const [query, setQuery] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isPhotoPreviewOpen, setIsPhotoPreviewOpen] = useState(false)
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [formState, setFormState] = useState<ItemFormState>(emptyFormState)
  const [itemPendingDelete, setItemPendingDelete] = useState<Item | null>(null)
  const photoInputRef = useRef<HTMLInputElement | null>(null)

  const { results } = useSearch(items, query, 300)
  const hasItems = items.length > 0
  const groupedResults = useMemo(() => {
    const groups = new Map<string, Item[]>()

    for (const item of results) {
      const categoryKey = normalizeCategory(item.category)
      const categoryItems = groups.get(categoryKey) ?? []
      groups.set(categoryKey, [...categoryItems, item])
    }

    const extraCategories = [...groups.keys()]
      .filter(
        (category) =>
          category !== uncategorizedKey &&
          !categoryOptions.includes(
            category as (typeof categoryOptions)[number],
          ),
      )
      .sort((a, b) => a.localeCompare(b))

    const orderedCategories = [
      ...categoryOptions,
      ...extraCategories,
      uncategorizedKey,
    ]

    return orderedCategories
      .map((category) => ({
        category,
        items: groups.get(category) ?? [],
      }))
      .filter((section) => section.items.length > 0)
  }, [results])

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

  const handlePhotoSelect = async (file?: File) => {
    if (!file) return

    try {
      const dataUrl = await readFileAsDataUrl(file)
      setFormState((current) => ({ ...current, photoDataUrl: dataUrl }))
      showToast('Photo added.', 'success')
    } catch {
      showToast('Could not read selected photo.', 'error')
    }
  }

  const removePhoto = () => {
    setFormState((current) => ({ ...current, photoDataUrl: undefined }))
  }

  const openPhotoPreview = () => {
    if (!formState.photoDataUrl) return
    setIsPhotoPreviewOpen(true)
  }

  const triggerPhotoPicker = () => {
    photoInputRef.current?.click()
  }

  const handleSubmit = async () => {
    if (!formState.name.trim()) {
      showToast('Item name is required.', 'warning')
      return
    }

    if (!formState.category.trim()) {
      showToast('Category is required.', 'warning')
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
        subtitle="Add, search, edit, and delete catalog items by category."
        title="Item Catalog"
      />

      <SearchBar onChange={setQuery} value={query} />

      {isFormOpen ? (
        <section className="rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-foreground">
            {editingItem ? 'Edit Item' : 'Add Item'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Search keywords are generated automatically. Add item photos for
            faster visual selection in stock and pricing flows.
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
                Category *
              </span>
              <select
                className="h-12 w-full rounded-lg border bg-background px-3 text-base"
                onChange={(event) =>
                  handleChange('category', event.target.value)
                }
                value={formState.category}
              >
                <option value="">Select category</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {getCategoryLabel(category)}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-foreground">
                Photo (optional)
              </span>
              <div className="flex items-center gap-3 rounded-lg border bg-background p-3">
                {formState.photoDataUrl ? (
                  <img
                    alt="Item preview"
                    className="size-16 shrink-0 rounded-md border object-cover"
                    decoding="async"
                    loading="lazy"
                    src={formState.photoDataUrl}
                  />
                ) : (
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-md border bg-muted">
                    <ImagePlus className="size-5 text-muted-foreground" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {formState.photoDataUrl
                      ? 'Photo selected'
                      : 'No photo selected'}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Use photo for faster item recognition.
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                  <Button
                    onClick={triggerPhotoPicker}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {formState.photoDataUrl ? 'Update' : 'Upload'}
                  </Button>
                  <Button
                    disabled={!formState.photoDataUrl}
                    onClick={openPhotoPreview}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    View
                  </Button>
                  <Button
                    disabled={!formState.photoDataUrl}
                    onClick={removePhoto}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Remove
                  </Button>
                </div>
              </div>
              <input
                accept="image/*"
                className="hidden"
                onChange={(event) =>
                  void handlePhotoSelect(event.target.files?.[0])
                }
                ref={photoInputRef}
                type="file"
              />
            </div>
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
          description="Create your catalog first. Category grouping and photo previews help quick entry."
          icon={<Tag className="size-6" />}
          title="No items in catalog yet"
        />
      ) : null}

      {!isLoading && hasItems ? (
        <div className="space-y-4">
          {groupedResults.map((section) => (
            <section
              className="rounded-xl border bg-card p-3 shadow-sm"
              key={section.category}
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-base font-semibold text-foreground">
                  {getCategoryLabel(section.category)}
                </h3>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  {section.items.length} items
                </span>
              </div>

              <ul className="space-y-2">
                {section.items.map((item) => (
                  <li
                    className="rounded-lg border bg-background p-3"
                    key={item.id}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {item.photoDataUrl ? (
                          <img
                            alt={`${item.name} photo`}
                            className="size-12 shrink-0 rounded-md border object-cover"
                            decoding="async"
                            loading="lazy"
                            src={item.photoDataUrl}
                          />
                        ) : (
                          <div
                            className="flex size-12 shrink-0 items-center justify-center rounded-md border bg-muted"
                            aria-hidden
                          >
                            <Tag className="size-5 text-muted-foreground" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="truncate text-base font-semibold text-foreground">
                            {item.name}
                          </h4>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {getCategoryLabel(normalizeCategory(item.category))}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-2">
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
            </section>
          ))}
        </div>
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

      {isPhotoPreviewOpen && formState.photoDataUrl ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4"
          role="dialog"
        >
          <div className="w-full max-w-xl rounded-xl border bg-card p-3 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground">
                Item photo preview
              </h3>
              <Button
                onClick={() => setIsPhotoPreviewOpen(false)}
                size="sm"
                type="button"
                variant="outline"
              >
                Close
              </Button>
            </div>
            <img
              alt="Item photo preview"
              className="max-h-[70vh] w-full rounded-lg border object-contain"
              src={formState.photoDataUrl}
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}
