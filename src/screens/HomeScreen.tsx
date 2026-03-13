import { useLiveQuery } from 'dexie-react-hooks'
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CircleAlert,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { EmptyState, PageHeader, useToast } from '@/components/shared'
import { Button, buttonVariants } from '@/components/ui/button'
import { db } from '@/db/database'
import { clearSeedData, seedDatabase } from '@/db/seed'
import type { PaymentMethod, PurchasePaymentMethod } from '@/types/models'

const LOW_STOCK_THRESHOLD = 5
const SOLD_BREAKDOWN_COLORS = [
  'bg-fuchsia-500',
  'bg-amber-500',
  'bg-violet-500',
  'bg-cyan-500',
  'bg-orange-500',
  'bg-rose-500',
]
const SOLD_BREAKDOWN_COLOR_HEX = [
  '#d946ef',
  '#f59e0b',
  '#8b5cf6',
  '#06b6d4',
  '#f97316',
  '#f43f5e',
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatCompactCurrency(value: number) {
  const absolute = Math.abs(value)

  if (absolute >= 10000000) {
    return `${value < 0 ? '-' : ''}₹${(absolute / 10000000).toFixed(1)}Cr`
  }
  if (absolute >= 100000) {
    return `${value < 0 ? '-' : ''}₹${(absolute / 100000).toFixed(1)}L`
  }
  if (absolute >= 1000) {
    return `${value < 0 ? '-' : ''}₹${(absolute / 1000).toFixed(1)}K`
  }
  return `${value < 0 ? '-' : ''}₹${absolute.toFixed(0)}`
}

function percentOf(value: number, total: number) {
  if (total <= 0) return 0
  return Math.round((value / total) * 100)
}

function clampWidth(value: number) {
  return `${Math.max(0, Math.min(value, 100))}%`
}

function paymentSplit<T extends PaymentMethod | PurchasePaymentMethod>(
  rows: Array<{ method: T; amount: number }>,
) {
  let upi = 0
  let cash = 0

  for (const row of rows) {
    if (row.method === 'UPI') upi += row.amount
    if (row.method === 'CASH') cash += row.amount
  }

  const total = upi + cash
  return {
    upi,
    cash,
    total,
    upiPct: percentOf(upi, total),
    cashPct: percentOf(cash, total),
  }
}

function PaymentSplitBars({
  title,
  upiAmount,
  cashAmount,
  upiPct,
  cashPct,
}: {
  title: string
  upiAmount: number
  cashAmount: number
  upiPct: number
  cashPct: number
}) {
  const totalAmount = upiAmount + cashAmount

  return (
    <div className="rounded-xl border bg-card p-3 shadow-sm">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <div className="mt-3 space-y-2.5">
        <div className="flex items-center gap-1.5">
          <div className="h-5 flex-1 overflow-hidden rounded-full border border-border bg-muted">
            {totalAmount > 0 ? (
              <div className="flex h-full w-full">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: clampWidth(upiPct) }}
                />
                <div
                  className="h-full bg-blue-500"
                  style={{ width: clampWidth(cashPct) }}
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-full bg-emerald-500" />
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              UPI {upiPct}% ({formatCurrency(upiAmount)})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-full bg-blue-500" />
            <span className="font-medium text-blue-700 dark:text-blue-400">
              CASH {cashPct}% ({formatCurrency(cashAmount)})
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function SnapshotBars({
  revenue,
  cost,
  profit,
}: {
  revenue: number
  cost: number
  profit: number
}) {
  const positiveProfit = Math.max(profit, 0)
  const negativeProfit = Math.abs(Math.min(profit, 0))
  const maxValue = Math.max(revenue, cost, positiveProfit, negativeProfit, 1)

  const revenuePct = percentOf(revenue, maxValue)
  const costPct = percentOf(cost, maxValue)
  const profitLabel = profit >= 0 ? 'Profit' : 'Loss'
  const profitPct =
    profit >= 0
      ? percentOf(positiveProfit, maxValue)
      : percentOf(negativeProfit, maxValue)

  return (
    <section className="rounded-xl border bg-card p-3 shadow-sm">
      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-foreground">Revenue</span>
            <span className="font-bold text-foreground">
              {formatCurrency(revenue)}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: clampWidth(revenuePct) }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-foreground">Cost</span>
            <span className="font-bold text-foreground">
              {formatCurrency(cost)}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-red-500"
              style={{ width: clampWidth(costPct) }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span
              className={
                profit >= 0
                  ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                  : 'font-semibold text-red-700 dark:text-red-400'
              }
            >
              {profitLabel}
            </span>
            <span
              className={
                profit >= 0
                  ? 'font-bold text-emerald-700 dark:text-emerald-400'
                  : 'font-bold text-red-700 dark:text-red-400'
              }
            >
              {formatCurrency(Math.abs(profit))}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={
                profit >= 0
                  ? 'h-full rounded-full bg-emerald-500'
                  : 'h-full rounded-full bg-red-500'
              }
              style={{ width: clampWidth(profitPct) }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomeScreen() {
  const [isSoldBreakdownOpen, setIsSoldBreakdownOpen] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)
  const { showToast } = useToast()

  const items = useLiveQuery(
    () => db.items.toArray().then((r) => r.filter((x) => !x._deleted)),
    [],
  )
  const stockEntries = useLiveQuery(
    () => db.stockEntries.toArray().then((r) => r.filter((x) => !x._deleted)),
    [],
  )
  const invoices = useLiveQuery(
    () => db.invoices.toArray().then((r) => r.filter((x) => !x._deleted)),
    [],
  )
  const invoiceLines = useLiveQuery(
    () => db.invoiceLines.toArray().then((r) => r.filter((x) => !x._deleted)),
    [],
  )

  const isLoading =
    items === undefined ||
    stockEntries === undefined ||
    invoices === undefined ||
    invoiceLines === undefined

  if (isLoading) {
    return (
      <section className="rounded-xl border bg-card p-4 shadow-sm">
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      </section>
    )
  }

  const soldByItem = new Map<string, number>()
  for (const line of invoiceLines) {
    soldByItem.set(
      line.itemId,
      (soldByItem.get(line.itemId) ?? 0) + line.quantity,
    )
  }

  const addedByItem = new Map<string, number>()
  for (const entry of stockEntries) {
    addedByItem.set(
      entry.itemId,
      (addedByItem.get(entry.itemId) ?? 0) + entry.quantity,
    )
  }

  const stockRows = items.map((item) => {
    const currentQty =
      (addedByItem.get(item.id) ?? 0) - (soldByItem.get(item.id) ?? 0)
    return {
      itemId: item.id,
      itemName: item.name,
      currentQty,
    }
  })

  const totalRevenue = invoices.reduce(
    (sum, invoice) => sum + invoice.totalAmount,
    0,
  )
  const totalCost = invoiceLines.reduce(
    (sum, line) => sum + (line.totalCostAtSale ?? 0),
    0,
  )
  const grossProfit = totalRevenue - totalCost

  const totalStockInvestment = stockEntries.reduce(
    (sum, entry) => sum + entry.buyingRate * entry.quantity,
    0,
  )

  const totalItems = items.length
  const lowStockItems = stockRows.filter(
    (row) => row.currentQty > 0 && row.currentQty <= LOW_STOCK_THRESHOLD,
  )
  const outOfStockItems = stockRows.filter((row) => row.currentQty <= 0)
  const inStockItems = stockRows.filter((row) => row.currentQty > 0)
  const topAvailableItems = [...inStockItems]
    .sort((a, b) => b.currentQty - a.currentQty)
    .slice(0, 5)

  const sellingSplit = paymentSplit(
    invoices
      .filter((invoice) => invoice.paymentMethod !== 'MIXED')
      .map((invoice) => ({
        method: invoice.paymentMethod as PurchasePaymentMethod,
        amount: invoice.totalAmount,
      })),
  )

  const buyingSplit = paymentSplit(
    stockEntries.map((entry) => ({
      method: entry.purchasePaymentMethod ?? 'CASH',
      amount: entry.buyingRate * entry.quantity,
    })),
  )

  const alertRows = [...outOfStockItems, ...lowStockItems].slice(0, 8)
  const totalBoughtPacks = stockEntries.reduce(
    (sum, entry) => sum + Math.max(entry.quantity, 0),
    0,
  )
  const totalSoldPacks = invoiceLines.reduce(
    (sum, line) => sum + Math.max(line.quantity, 0),
    0,
  )
  const soldVsBoughtPct = percentOf(
    totalSoldPacks,
    Math.max(totalBoughtPacks, 1),
  )
  const itemNameById = new Map(items.map((item) => [item.id, item.name]))

  const salesByItem = new Map<string, { qty: number; revenue: number }>()
  for (const line of invoiceLines) {
    const current = salesByItem.get(line.itemId) ?? { qty: 0, revenue: 0 }
    current.qty += line.quantity
    current.revenue += line.subtotal ?? line.quantity * line.unitPrice
    salesByItem.set(line.itemId, current)
  }

  const soldBreakdown = [...salesByItem.entries()]
    .map(([itemId, metrics]) => ({
      itemId,
      itemName: itemNameById.get(itemId) ?? 'Unknown item',
      qty: metrics.qty,
      revenue: metrics.revenue,
    }))
    .sort((a, b) => {
      if (b.qty !== a.qty) return b.qty - a.qty
      return b.revenue - a.revenue
    })

  const topSellers = soldBreakdown.slice(0, 3)
  const soldBreakdownTop = soldBreakdown.slice(0, 5)
  const soldBreakdownOthersQty = soldBreakdown
    .slice(5)
    .reduce((sum, item) => sum + item.qty, 0)
  const soldBreakdownRows =
    soldBreakdownOthersQty > 0
      ? [
          ...soldBreakdownTop,
          {
            itemId: 'others',
            itemName: 'Others',
            qty: soldBreakdownOthersQty,
            revenue: 0,
          },
        ]
      : soldBreakdownTop
  const donutBaseTotal = Math.max(totalBoughtPacks, totalSoldPacks, 1)
  const remainingPacks = Math.max(donutBaseTotal - totalSoldPacks, 0)
  const soldDonutSegments = soldBreakdownRows.map((row, index) => ({
    id: row.itemId,
    label: row.itemName,
    qty: row.qty,
    colorClass: SOLD_BREAKDOWN_COLORS[index % SOLD_BREAKDOWN_COLORS.length],
    colorHex: SOLD_BREAKDOWN_COLOR_HEX[index % SOLD_BREAKDOWN_COLOR_HEX.length],
  }))
  const donutSegments = [
    ...soldDonutSegments,
    {
      id: 'remaining',
      label: 'Remaining',
      qty: remainingPacks,
      colorClass: 'bg-blue-500',
      colorHex: '#3b82f6',
    },
  ]
  let donutCursorPct = 0
  const expandedDonutGradientStops = donutSegments
    .filter((segment) => segment.qty > 0)
    .map((segment) => {
      const start = donutCursorPct
      const span = (segment.qty / donutBaseTotal) * 100
      donutCursorPct += span
      return `${segment.colorHex} ${start}% ${donutCursorPct}%`
    })
  const expandedDonutGradient =
    expandedDonutGradientStops.length > 0
      ? `conic-gradient(${expandedDonutGradientStops.join(', ')})`
      : 'conic-gradient(#1f2937 0 100%)'

  const bestSeller = topSellers[0]

  return (
    <section className="space-y-4 pb-4">
      <PageHeader
        title="Home Dashboard"
        subtitle="Revenue, stock health, and payment split."
      />

      <section className="rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Quick actions</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Link
            className={buttonVariants({
              size: 'sm',
              variant: 'outline',
              className: 'h-10 px-1.5 text-xs sm:h-12 sm:px-3 sm:text-sm',
            })}
            to="/stock"
          >
            Add Stock
          </Link>
          <Link
            className={buttonVariants({
              size: 'sm',
              className: 'h-10 px-1.5 text-xs sm:h-12 sm:px-3 sm:text-sm',
            })}
            to="/sale"
          >
            New Sale
          </Link>
          <Link
            className={buttonVariants({
              size: 'sm',
              variant: 'outline',
              className: 'h-10 px-1.5 text-xs sm:h-12 sm:px-3 sm:text-sm',
            })}
            to="/prices"
          >
            Prices
          </Link>
          <Link
            className={buttonVariants({
              size: 'sm',
              variant: 'outline',
              className: 'h-10 px-1.5 text-xs sm:h-12 sm:px-3 sm:text-sm',
            })}
            to="/invoices"
          >
            Invoices
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border-l-4 border-emerald-500 bg-card p-2 shadow-sm">
          <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
            Revenue
          </p>
          <p className="mt-1 text-lg font-bold text-foreground sm:text-2xl">
            <span className="sm:hidden">
              {formatCompactCurrency(totalRevenue)}
            </span>
            <span className="hidden sm:inline">
              {formatCurrency(totalRevenue)}
            </span>
          </p>
        </div>
        <div className="rounded-xl border-l-4 border-red-500 bg-card p-2 shadow-sm">
          <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
            Cost
          </p>
          <p className="mt-1 text-lg font-bold text-foreground sm:text-2xl">
            <span className="sm:hidden">
              {formatCompactCurrency(totalCost)}
            </span>
            <span className="hidden sm:inline">
              {formatCurrency(totalCost)}
            </span>
          </p>
        </div>
        <div
          className={
            grossProfit >= 0
              ? 'rounded-xl border-l-4 border-emerald-500 bg-card p-2 shadow-sm'
              : 'rounded-xl border-l-4 border-red-500 bg-card p-2 shadow-sm'
          }
        >
          <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
            P/L
          </p>
          <p className="mt-1 text-lg font-bold text-foreground sm:text-2xl">
            <span className="sm:hidden">
              {formatCompactCurrency(grossProfit)}
            </span>
            <span className="hidden sm:inline">
              {formatCurrency(grossProfit)}
            </span>
          </p>
        </div>
      </section>

      <div className="rounded-xl border-l-4 border-purple-500 bg-card p-3 shadow-sm">
        <p className="text-xs font-medium text-muted-foreground">
          Stock investment
        </p>
        <p className="mt-1 text-2xl font-bold text-purple-700 dark:text-purple-400">
          <span className="sm:hidden">
            {formatCompactCurrency(totalStockInvestment)}
          </span>
          <span className="hidden sm:inline">
            {formatCurrency(totalStockInvestment)}
          </span>
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Total spent on buying stock
        </p>
      </div>

      <SnapshotBars
        revenue={totalRevenue}
        cost={totalCost}
        profit={grossProfit}
      />

      <section className="rounded-xl border bg-card p-3 shadow-sm">
        {bestSeller ? (
          <div className="space-y-3">
            <div className="rounded-lg border bg-background p-3">
              <p className="text-xs font-medium text-muted-foreground">
                Best seller
              </p>
              <p className="mt-1 text-xl font-bold text-foreground">
                {bestSeller.itemName}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                <p className="text-muted-foreground">
                  Qty sold:{' '}
                  <span className="font-semibold text-foreground">
                    {bestSeller.qty}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  Revenue:{' '}
                  <span className="font-semibold text-foreground">
                    {formatCurrency(bestSeller.revenue)}
                  </span>
                </p>
              </div>
            </div>

            {topSellers.length > 1 ? (
              <ul className="space-y-2">
                {topSellers.map((seller, index) => (
                  <li
                    className="flex items-center justify-between rounded-lg border bg-background p-2.5"
                    key={seller.itemId}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        #{index + 1} {seller.itemName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty {seller.qty}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(seller.revenue)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <EmptyState
            title="No sales yet"
            description="Best seller will appear after invoices are created."
          />
        )}
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <PaymentSplitBars
          title="Selling payment split"
          upiAmount={sellingSplit.upi}
          cashAmount={sellingSplit.cash}
          upiPct={sellingSplit.upiPct}
          cashPct={sellingSplit.cashPct}
        />
        <PaymentSplitBars
          title="Buying payment split"
          upiAmount={buyingSplit.upi}
          cashAmount={buyingSplit.cash}
          upiPct={buyingSplit.upiPct}
          cashPct={buyingSplit.cashPct}
        />
      </section>

      <section className="rounded-xl border bg-card p-3 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Sold momentum
          </h2>
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            {soldVsBoughtPct}%
          </p>
        </div>
        <button
          className="mt-3 w-full rounded-lg border border-transparent p-1 text-left focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          onClick={() => setIsSoldBreakdownOpen((current) => !current)}
          type="button"
        >
          <div className="flex flex-col items-center gap-2">
            <div
              className={
                isSoldBreakdownOpen
                  ? 'relative grid size-32 place-items-center rounded-full transition-all'
                  : 'relative grid size-20 place-items-center rounded-full transition-all'
              }
              style={{
                background: isSoldBreakdownOpen
                  ? expandedDonutGradient
                  : `conic-gradient(#10b981 ${clampWidth(soldVsBoughtPct)}, #3b82f6 0)`,
              }}
            >
              <div
                className={
                  isSoldBreakdownOpen
                    ? 'grid size-26 place-items-center rounded-full bg-card text-center'
                    : 'grid size-14 place-items-center rounded-full bg-card text-center'
                }
              >
                {isSoldBreakdownOpen ? (
                  <>
                    <p className="text-[10px] text-muted-foreground">Sold</p>
                    <p className="text-sm font-bold text-foreground">
                      {totalSoldPacks}/{donutBaseTotal}
                    </p>
                  </>
                ) : (
                  <span className="text-xs font-bold text-foreground">
                    {soldVsBoughtPct}%
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-full bg-emerald-500" />
                <span className="text-emerald-700 dark:text-emerald-400">
                  Sold
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-full bg-blue-500" />
                <span className="text-blue-700 dark:text-blue-400">
                  Remaining
                </span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <span>By item</span>
                {isSoldBreakdownOpen ? (
                  <ChevronUp className="size-4" />
                ) : (
                  <ChevronDown className="size-4" />
                )}
              </div>
            </div>
          </div>
        </button>

        {isSoldBreakdownOpen ? (
          <div className="mt-2 space-y-2 rounded-lg border bg-background p-3">
            <ul className="space-y-1.5">
              {donutSegments
                .filter((segment) => segment.qty > 0)
                .map((segment) => (
                  <li
                    className="flex items-center justify-between text-xs sm:text-sm"
                    key={`${segment.id}-legend`}
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        className={`inline-block size-2.5 rounded-full ${segment.colorClass}`}
                      />
                      <span className="truncate text-foreground">
                        {segment.label}
                      </span>
                    </div>
                    <span className="font-medium text-muted-foreground">
                      {segment.qty} packs (
                      {percentOf(segment.qty, Math.max(donutBaseTotal, 1))}%)
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg border bg-background p-2.5">
            <p className="text-xs text-muted-foreground">Bought total</p>
            <p className="text-2xl font-bold text-foreground">
              {totalBoughtPacks}
            </p>
          </div>
          <div className="rounded-lg border bg-background p-2.5">
            <p className="text-xs text-muted-foreground">Sold total</p>
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {totalSoldPacks}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Available now</h2>
        <div className="mt-3 rounded-lg border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-800 dark:bg-emerald-950/30">
          <p className="text-xs text-emerald-700 dark:text-emerald-400">
            In-stock ratio
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-900 dark:text-emerald-200">
            {inStockItems.length}/{totalItems}
          </p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
            {totalItems > 0
              ? `${Math.round((inStockItems.length / totalItems) * 100)}% of catalog is available`
              : 'No catalog items yet'}
          </p>
        </div>

        <div className="mt-3">
          {topAvailableItems.length > 0 ? (
            <ul className="space-y-2">
              {topAvailableItems.map((item, index) => (
                <li
                  className="flex items-center justify-between rounded-lg border bg-background p-2.5"
                  key={item.itemId}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      #{index + 1} {item.itemName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Ready to sell
                    </p>
                  </div>
                  <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                    {item.currentQty}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No available stock"
              description="Add stock entries to see what can be sold now."
            />
          )}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <AlertTriangle className="size-5 text-amber-500" />
          Need refill
        </h2>

        {alertRows.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No stock alerts"
              description="All items have healthy stock levels."
            />
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {alertRows.map((row) => {
              const isOut = row.currentQty <= 0
              return (
                <li
                  className="flex items-center justify-between rounded-lg border bg-background p-3"
                  key={row.itemId}
                >
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-foreground">
                      {row.itemName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Available packs
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isOut ? (
                      <CircleAlert className="size-4 text-red-500" />
                    ) : (
                      <AlertTriangle className="size-4 text-amber-500" />
                    )}
                    <span
                      className={
                        isOut
                          ? 'text-lg font-bold text-red-600 dark:text-red-400'
                          : 'text-lg font-bold text-amber-700 dark:text-amber-400'
                      }
                    >
                      {row.currentQty}
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-dashed border-amber-500 bg-amber-50 p-3 shadow-sm dark:bg-amber-950/20">
        <h2 className="text-sm font-semibold text-amber-700 dark:text-amber-400">
          Demo tools
        </h2>
        <div className="mt-2 flex gap-2">
          <Button
            disabled={isSeeding}
            onClick={async () => {
              setIsSeeding(true)
              try {
                const seeded = await seedDatabase()
                showToast(
                  seeded
                    ? 'Sample data seeded successfully.'
                    : 'Database already has data.',
                  seeded ? 'success' : 'warning',
                )
              } catch {
                showToast('Seed failed.', 'error')
              } finally {
                setIsSeeding(false)
              }
            }}
            size="sm"
            type="button"
            variant="outline"
          >
            {isSeeding ? 'Seeding...' : 'Seed sample data'}
          </Button>
          <Button
            disabled={isSeeding}
            onClick={async () => {
              setIsSeeding(true)
              try {
                await clearSeedData()
                showToast('All data cleared.', 'success')
              } catch {
                showToast('Clear failed.', 'error')
              } finally {
                setIsSeeding(false)
              }
            }}
            size="sm"
            type="button"
            variant="outline"
          >
            Clear all data
          </Button>
        </div>
      </section>
    </section>
  )
}
