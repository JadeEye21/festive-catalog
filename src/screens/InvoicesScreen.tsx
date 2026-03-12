import Fuse from 'fuse.js'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  EmptyState,
  PageHeader,
  PaymentMethodBadge,
  SearchBar,
} from '@/components/shared'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useInvoices } from '@/hooks/useInvoices'
import type { Invoice, InvoiceLine } from '@/types/models'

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

const fuseOptions = {
  keys: ['customerName', 'invoiceNumber'],
  threshold: 0.4,
  minMatchCharLength: 2,
  ignoreLocation: true,
}

export function InvoicesScreen() {
  const { invoices, invoiceLines, isLoading } = useInvoices()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query, 300)

  const linesByInvoice = useMemo(() => {
    const map = new Map<string, InvoiceLine[]>()
    for (const line of invoiceLines) {
      const list = map.get(line.invoiceId) ?? []
      list.push(line)
      map.set(line.invoiceId, list)
    }
    return map
  }, [invoiceLines])

  const filtered = useMemo(() => {
    if (!debouncedQuery.trim() || debouncedQuery.trim().length < 2) {
      return invoices
    }
    const fuse = new Fuse(invoices, fuseOptions)
    return fuse.search(debouncedQuery).map((r) => r.item)
  }, [invoices, debouncedQuery])

  if (isLoading) {
    return (
      <section className="rounded-xl border bg-card p-4 shadow-sm">
        <p className="text-sm text-muted-foreground">Loading invoices...</p>
      </section>
    )
  }

  return (
    <section className="space-y-4 pb-4">
      <PageHeader
        title="Invoices"
        subtitle={`${invoices.length} invoice${invoices.length === 1 ? '' : 's'} total`}
      />

      {invoices.length > 0 ? (
        <SearchBar
          onChange={setQuery}
          placeholder="Search by customer or invoice #..."
          value={query}
        />
      ) : null}

      {invoices.length === 0 ? (
        <EmptyState
          title="No invoices yet"
          description="Invoices will appear here after you create a sale."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matches"
          description="Try a different search term."
        />
      ) : (
        <ul className="space-y-2">
          {filtered.map((invoice) => (
            <InvoiceCard
              invoice={invoice}
              key={invoice.id}
              lines={linesByInvoice.get(invoice.id) ?? []}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function InvoiceCard({
  invoice,
  lines,
}: {
  invoice: Invoice
  lines: InvoiceLine[]
}) {
  const itemCount = lines.length
  const totalCost = lines.reduce((s, l) => s + (l.totalCostAtSale ?? 0), 0)
  const profit = invoice.totalAmount - totalCost
  const marginPct =
    invoice.totalAmount > 0
      ? Math.round((profit / invoice.totalAmount) * 100)
      : 0

  return (
    <li>
      <Link
        className="block rounded-xl border bg-card p-3 shadow-sm transition-colors hover:bg-muted/50"
        to={`/invoices/${invoice.id}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-foreground">
              {invoice.customerName}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {invoice.invoiceNumber} &middot; {formatDate(invoice.date)}{' '}
              &middot; {itemCount} item{itemCount === 1 ? '' : 's'}
            </p>
            {totalCost > 0 ? (
              <p
                className={
                  profit >= 0
                    ? 'mt-0.5 text-xs text-emerald-600 dark:text-emerald-400'
                    : 'mt-0.5 text-xs text-red-600 dark:text-red-400'
                }
              >
                {profit >= 0 ? '+' : ''}
                {formatCurrency(profit)} ({marginPct}%)
              </p>
            ) : null}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-lg font-bold text-foreground">
              {formatCurrency(invoice.totalAmount)}
            </p>
            <div className="mt-1">
              <PaymentMethodBadge method={invoice.paymentMethod} />
            </div>
          </div>
        </div>
        {invoice.deliveryCharge && invoice.deliveryCharge > 0 ? (
          <p className="mt-1.5 text-xs text-muted-foreground">
            Incl. delivery {formatCurrency(invoice.deliveryCharge)}
          </p>
        ) : null}
      </Link>
    </li>
  )
}
