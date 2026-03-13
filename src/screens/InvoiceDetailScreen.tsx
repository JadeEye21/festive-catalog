import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, Loader2, Share2, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
  EmptyState,
  PageHeader,
  PaymentMethodBadge,
  useToast,
} from '@/components/shared'
import { Button } from '@/components/ui/button'
import { db } from '@/db/database'
import { useInvoices } from '@/hooks/useInvoices'
import { generateInvoiceImageDataUrl } from '@/lib/invoiceImage'
import type { Item } from '@/types/models'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function InvoiceDetailScreen() {
  const { id } = useParams<{ id: string }>()
  const { getInvoiceById } = useInvoices()
  const { showToast } = useToast()
  const [isGenerating, setIsGenerating] = useState(false)
  const [billImageUrl, setBillImageUrl] = useState<string | null>(null)

  const data = useLiveQuery(async () => {
    if (!id) return null
    const result = await getInvoiceById(id)
    if (!result) return null

    const itemIds = [...new Set(result.lines.map((l) => l.itemId))]
    const items = await db.items.where('id').anyOf(itemIds).toArray()
    const itemMap = new Map<string, Item>(items.map((i) => [i.id, i]))

    return { ...result, itemMap }
  }, [id])

  if (data === undefined) {
    return (
      <section className="rounded-xl border bg-card p-4 shadow-sm">
        <p className="text-sm text-muted-foreground">Loading invoice...</p>
      </section>
    )
  }

  if (data === null) {
    return (
      <section className="space-y-4 pb-4">
        <BackLink />
        <EmptyState
          title="Invoice not found"
          description="This invoice may have been deleted."
        />
      </section>
    )
  }

  const { invoice, lines, itemMap } = data
  const lineItemsTotal = lines.reduce((sum, l) => sum + l.subtotal, 0)
  const deliveryCharge = invoice.deliveryCharge ?? 0

  const templateLines = lines.map((line) => ({
    ...line,
    itemName: itemMap.get(line.itemId)?.name ?? 'Unknown',
  }))

  const handleGenerateBill = async () => {
    setIsGenerating(true)
    try {
      const dataUrl = await generateInvoiceImageDataUrl(invoice, templateLines)
      setBillImageUrl(dataUrl)
    } catch {
      showToast('Could not generate bill image.', 'error')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <section className="space-y-4 pb-4">
      <BackLink />

      <PageHeader
        title={invoice.invoiceNumber}
        subtitle={formatDate(invoice.date)}
        action={
          <Button
            disabled={isGenerating}
            onClick={() => void handleGenerateBill()}
            size="sm"
            type="button"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            {isGenerating ? (
              <Loader2 className="mr-1.5 size-4 animate-spin" />
            ) : (
              <Share2 className="mr-1.5 size-4" />
            )}
            {isGenerating ? 'Generating...' : 'Share'}
          </Button>
        }
      />

      <section className="space-y-2 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-sm font-semibold text-muted-foreground">
          Customer
        </h2>
        <p className="text-lg font-semibold text-foreground">
          {invoice.customerName}
        </p>
        {invoice.customerPhone ? (
          <p className="text-sm text-muted-foreground">
            {invoice.customerPhone}
          </p>
        ) : null}
        {invoice.specialRequest ? (
          <p className="text-sm text-muted-foreground italic">
            &ldquo;{invoice.specialRequest}&rdquo;
          </p>
        ) : null}
        <div className="pt-1">
          <PaymentMethodBadge method={invoice.paymentMethod} />
        </div>
      </section>

      <section className="rounded-xl border bg-card shadow-sm">
        <div className="border-b px-3 py-2">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Line Items
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="px-3 py-2 font-medium">Item</th>
                <th className="px-3 py-2 text-right font-medium">Qty</th>
                <th className="px-3 py-2 text-right font-medium">Rate</th>
                <th className="px-3 py-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => {
                const item = itemMap.get(line.itemId)
                const weightSuffix = line.weightLabel
                  ? ` (${line.weightLabel})`
                  : ''
                return (
                  <tr className="border-b last:border-b-0" key={line.id}>
                    <td className="px-3 py-2.5 font-medium text-foreground">
                      {item?.name ?? 'Unknown'}
                      {weightSuffix}
                    </td>
                    <td className="px-3 py-2.5 text-right text-foreground">
                      {line.quantity}
                    </td>
                    <td className="px-3 py-2.5 text-right text-muted-foreground">
                      {formatCurrency(line.unitPrice)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-foreground">
                      {formatCurrency(line.subtotal)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-3 shadow-sm">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Items subtotal</span>
            <span className="font-medium text-foreground">
              {formatCurrency(lineItemsTotal)}
            </span>
          </div>
          {deliveryCharge > 0 ? (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Delivery</span>
              <span className="font-medium text-foreground">
                {formatCurrency(deliveryCharge)}
              </span>
            </div>
          ) : null}
          <div className="border-t pt-2">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-foreground">
                Total
              </span>
              <span className="text-2xl font-bold text-foreground">
                {formatCurrency(invoice.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {billImageUrl ? (
        <div
          aria-modal="true"
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/80 p-4"
          role="dialog"
        >
          <div className="w-full max-w-md rounded-xl bg-card p-3 shadow-xl">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">
                Bill Preview
              </h3>
              <button
                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
                onClick={() => setBillImageUrl(null)}
                type="button"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mb-2 text-xs text-muted-foreground">
              Long-press the image below to save or share via WhatsApp.
            </p>
            <img
              alt={`Bill ${invoice.invoiceNumber}`}
              className="w-full rounded-lg border"
              src={billImageUrl}
            />
          </div>
        </div>
      ) : null}
    </section>
  )
}

function BackLink() {
  return (
    <Link
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      to="/invoices"
    >
      <ArrowLeft className="size-4" />
      Back to invoices
    </Link>
  )
}
