import Dexie, { type EntityTable } from 'dexie'

import type { SyncQueueEntry } from '@/db/syncQueue'
import type {
  Invoice,
  InvoiceLine,
  Item,
  SellingPrice,
  StockEntry,
} from '@/types/models'

class FestiveCatalogDB extends Dexie {
  items!: EntityTable<Item, 'id'>
  stockEntries!: EntityTable<StockEntry, 'id'>
  sellingPrices!: EntityTable<SellingPrice, 'id'>
  invoices!: EntityTable<Invoice, 'id'>
  invoiceLines!: EntityTable<InvoiceLine, 'id'>
  syncQueue!: EntityTable<SyncQueueEntry, 'id'>

  constructor() {
    super('festiveCatalogDb')

    this.version(1).stores({
      items: 'id, name, category, createdAt, updatedAt',
      stockEntries: 'id, itemId, dateAdded',
      sellingPrices: 'id, itemId, effectiveFrom, [itemId+effectiveFrom]',
      invoices: 'id, invoiceNumber, date, paymentMethod, createdAt',
      invoiceLines: 'id, invoiceId, itemId, [invoiceId+itemId]',
    })

    this.version(2).stores({
      items: 'id, name, category, createdAt, updatedAt',
      stockEntries:
        'id, itemId, dateAdded, packLabel, purchasePaymentMethod, supplierName',
      sellingPrices: 'id, itemId, effectiveFrom, [itemId+effectiveFrom]',
      invoices: 'id, invoiceNumber, date, paymentMethod, createdAt',
      invoiceLines: 'id, invoiceId, itemId, [invoiceId+itemId]',
    })

    this.version(3).stores({
      items: 'id, name, category, createdAt, updatedAt',
      stockEntries:
        'id, itemId, dateAdded, packLabel, purchasePaymentMethod, supplierName',
      sellingPrices: 'id, itemId, effectiveFrom, [itemId+effectiveFrom]',
      invoices:
        'id, invoiceNumber, date, paymentMethod, createdAt, specialRequest',
      invoiceLines:
        'id, invoiceId, itemId, weightLabel, [invoiceId+itemId], [itemId+weightLabel]',
    })

    this.version(4)
      .stores({
        items: 'id, name, category, createdAt, updatedAt',
        stockEntries:
          'id, itemId, dateAdded, packLabel, purchasePaymentMethod, supplierName',
        sellingPrices: 'id, itemId, effectiveFrom, [itemId+effectiveFrom]',
        invoices:
          'id, invoiceNumber, date, paymentMethod, createdAt, specialRequest',
        invoiceLines:
          'id, invoiceId, itemId, weightLabel, [invoiceId+itemId], [itemId+weightLabel]',
      })
      .upgrade((tx) =>
        tx
          .table('stockEntries')
          .toCollection()
          .modify((entry: StockEntry) => {
            if (!Number.isFinite(entry.quantity)) return
            const normalizedQty = Math.max(1, Math.round(entry.quantity))
            if (normalizedQty !== entry.quantity) {
              entry.quantity = normalizedQty
            }
          }),
      )

    this.version(5).stores({
      items: 'id, name, category, createdAt, updatedAt',
      stockEntries:
        'id, itemId, dateAdded, packLabel, purchasePaymentMethod, supplierName',
      sellingPrices:
        'id, itemId, packLabel, effectiveFrom, [itemId+effectiveFrom], [itemId+packLabel+effectiveFrom]',
      invoices:
        'id, invoiceNumber, date, paymentMethod, createdAt, specialRequest',
      invoiceLines:
        'id, invoiceId, itemId, weightLabel, [invoiceId+itemId], [itemId+weightLabel]',
    })

    this.version(6).stores({
      items: 'id, name, category, createdAt, updatedAt',
      stockEntries:
        'id, itemId, dateAdded, packLabel, purchasePaymentMethod, supplierName',
      sellingPrices:
        'id, itemId, packLabel, effectiveFrom, [itemId+effectiveFrom], [itemId+packLabel+effectiveFrom]',
      invoices:
        'id, invoiceNumber, date, paymentMethod, createdAt, specialRequest',
      invoiceLines:
        'id, invoiceId, itemId, weightLabel, [invoiceId+itemId], [itemId+weightLabel]',
      syncQueue: 'id, tableName, recordId, status, timestamp',
    })

    this.version(7).stores({
      items: 'id, name, category, createdAt, updatedAt',
      stockEntries:
        'id, itemId, dateAdded, packLabel, purchasePaymentMethod, supplierName',
      sellingPrices:
        'id, itemId, packLabel, effectiveFrom, [itemId+effectiveFrom], [itemId+packLabel+effectiveFrom]',
      invoices:
        'id, invoiceNumber, date, paymentMethod, createdAt, specialRequest, deliveryCharge',
      invoiceLines:
        'id, invoiceId, itemId, weightLabel, [invoiceId+itemId], [itemId+weightLabel]',
      syncQueue: 'id, tableName, recordId, status, timestamp',
    })

    this.version(8)
      .stores({
        items: 'id, name, category, createdAt, updatedAt',
        stockEntries:
          'id, itemId, dateAdded, packLabel, purchasePaymentMethod, supplierName',
        sellingPrices:
          'id, itemId, packLabel, effectiveFrom, [itemId+effectiveFrom], [itemId+packLabel+effectiveFrom]',
        invoices:
          'id, invoiceNumber, date, paymentMethod, createdAt, specialRequest, deliveryCharge',
        invoiceLines:
          'id, invoiceId, itemId, weightLabel, [invoiceId+itemId], [itemId+weightLabel]',
        syncQueue: 'id, tableName, recordId, status, timestamp',
      })
      .upgrade(async (tx) => {
        const invoicesTable = tx.table('invoices')
        const linesTable = tx.table('invoiceLines')
        const allInvoices = await invoicesTable.toArray()

        for (const inv of allInvoices) {
          const invLines = await linesTable
            .where('invoiceId')
            .equals(inv.id)
            .toArray()
          const lineItemsTotal = invLines.reduce(
            (sum: number, l: InvoiceLine) => sum + (l.subtotal ?? 0),
            0,
          )
          const delivery = (inv as Invoice).deliveryCharge ?? 0
          const correctTotal = lineItemsTotal + delivery

          if (inv.totalAmount !== correctTotal) {
            await invoicesTable.update(inv.id, { totalAmount: correctTotal })
          }
        }
      })
  }
}

export const db = new FestiveCatalogDB()
