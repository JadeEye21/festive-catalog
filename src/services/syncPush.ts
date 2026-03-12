import { db } from '@/db/database'
import {
  getPendingChanges,
  markFailed,
  markSynced,
  type SyncQueueEntry,
  type SyncTableName,
} from '@/db/syncQueue'
import {
  appendRows,
  createSheet,
  getSheetNames,
  readSheet,
  writeRows,
} from '@/services/sheetsClient'
import type {
  Invoice,
  InvoiceLine,
  Item,
  SellingPrice,
  StockEntry,
} from '@/types/models'

export const TABLE_CONFIGS: Record<
  SyncTableName,
  { sheetName: string; columns: string[] }
> = {
  items: {
    sheetName: 'Items',
    columns: [
      'id',
      'name',
      'aliases',
      'category',
      'unit',
      'createdAt',
      'updatedAt',
      '_deleted',
      'deletedAt',
    ],
  },
  stockEntries: {
    sheetName: 'StockEntries',
    columns: [
      'id',
      'itemId',
      'buyingRate',
      'quantity',
      'packLabel',
      'purchasePaymentMethod',
      'supplierName',
      'dateAdded',
      'notes',
      '_deleted',
      'deletedAt',
    ],
  },
  sellingPrices: {
    sheetName: 'SellingPrices',
    columns: [
      'id',
      'itemId',
      'packLabel',
      'sellingPrice',
      'effectiveFrom',
      '_deleted',
      'deletedAt',
    ],
  },
  invoices: {
    sheetName: 'Invoices',
    columns: [
      'id',
      'invoiceNumber',
      'customerName',
      'customerPhone',
      'specialRequest',
      'date',
      'paymentMethod',
      'deliveryCharge',
      'totalAmount',
      'createdAt',
      '_deleted',
      'deletedAt',
    ],
  },
  invoiceLines: {
    sheetName: 'InvoiceLines',
    columns: [
      'id',
      'invoiceId',
      'itemId',
      'weightLabel',
      'quantity',
      'unitPrice',
      'isPriceModified',
      'subtotal',
      'unitBuyingCostAtSale',
      'totalCostAtSale',
      'costMethod',
      '_deleted',
      'deletedAt',
    ],
  },
}

type AnyRecord = Item | StockEntry | SellingPrice | Invoice | InvoiceLine

function recordToRow(
  record: Record<string, unknown>,
  columns: string[],
): string[] {
  return columns.map((col) => {
    const value = record[col]
    if (value === undefined || value === null) return ''
    if (Array.isArray(value)) return JSON.stringify(value)
    if (typeof value === 'boolean') return String(value)
    return String(value)
  })
}

async function getRecordFromDb(
  tableName: SyncTableName,
  recordId: string,
): Promise<AnyRecord | undefined> {
  switch (tableName) {
    case 'items':
      return db.items.get(recordId)
    case 'stockEntries':
      return db.stockEntries.get(recordId)
    case 'sellingPrices':
      return db.sellingPrices.get(recordId)
    case 'invoices':
      return db.invoices.get(recordId)
    case 'invoiceLines':
      return db.invoiceLines.get(recordId)
  }
}

async function ensureSheetWithHeaders(
  sheetName: string,
  columns: string[],
  existingSheets: string[],
): Promise<void> {
  if (!existingSheets.includes(sheetName)) {
    await createSheet(sheetName)
    await appendRows(sheetName, [columns])
    return
  }

  const rows = await readSheet(sheetName)
  if (rows.length === 0) {
    await appendRows(sheetName, [columns])
  }
}

async function findRowIndex(
  sheetName: string,
  recordId: string,
): Promise<number | null> {
  const rows = await readSheet(sheetName)
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === recordId) {
      return i + 1
    }
  }
  return null
}

async function processEntry(
  entry: SyncQueueEntry,
  existingSheets: string[],
): Promise<boolean> {
  const config = TABLE_CONFIGS[entry.tableName]
  if (!config) return false

  await ensureSheetWithHeaders(config.sheetName, config.columns, existingSheets)
  if (!existingSheets.includes(config.sheetName)) {
    existingSheets.push(config.sheetName)
  }

  const record = await getRecordFromDb(entry.tableName, entry.recordId)

  if (entry.operation === 'create') {
    if (!record) return false
    const row = recordToRow(
      record as unknown as Record<string, unknown>,
      config.columns,
    )
    await appendRows(config.sheetName, [row])
    return true
  }

  if (entry.operation === 'update' || entry.operation === 'delete') {
    if (!record) return false
    const rowIndex = await findRowIndex(config.sheetName, entry.recordId)
    if (rowIndex) {
      const row = recordToRow(
        record as unknown as Record<string, unknown>,
        config.columns,
      )
      await writeRows(config.sheetName, rowIndex, [row])
    } else {
      const row = recordToRow(
        record as unknown as Record<string, unknown>,
        config.columns,
      )
      await appendRows(config.sheetName, [row])
    }
    return true
  }

  return false
}

export interface PushSyncResult {
  processed: number
  succeeded: number
  failed: number
  errors: string[]
}

export async function pushSync(batchSize = 50): Promise<PushSyncResult> {
  const pending = await getPendingChanges()
  const batch = pending.slice(0, batchSize)

  if (batch.length === 0) {
    return { processed: 0, succeeded: 0, failed: 0, errors: [] }
  }

  const existingSheets = await getSheetNames()
  const succeededIds: string[] = []
  const failedIds: string[] = []
  const errors: string[] = []

  for (const entry of batch) {
    try {
      const success = await processEntry(entry, existingSheets)
      if (success) {
        succeededIds.push(entry.id)
      } else {
        failedIds.push(entry.id)
        errors.push(
          `${entry.tableName}/${entry.recordId}: record not found in DB`,
        )
      }
    } catch (error) {
      failedIds.push(entry.id)
      const message =
        error instanceof Error ? error.message : 'Unknown push error'
      errors.push(`${entry.tableName}/${entry.recordId}: ${message}`)
    }
  }

  if (succeededIds.length > 0) await markSynced(succeededIds)
  if (failedIds.length > 0) await markFailed(failedIds)

  const result: PushSyncResult = {
    processed: batch.length,
    succeeded: succeededIds.length,
    failed: failedIds.length,
    errors,
  }

  console.log(
    `[pushSync] Processed ${result.processed}: ${result.succeeded} synced, ${result.failed} failed.`,
  )

  return result
}
