import { db } from '@/db/database'
import { type SyncTableName } from '@/db/syncQueue'
import { getSheetNames, readSheet } from '@/services/sheetsClient'

const SHEET_TO_TABLE: Record<string, SyncTableName> = {
  Items: 'items',
  StockEntries: 'stockEntries',
  SellingPrices: 'sellingPrices',
  Invoices: 'invoices',
  InvoiceLines: 'invoiceLines',
}

const TIMESTAMP_FIELDS: Record<SyncTableName, string> = {
  items: 'updatedAt',
  stockEntries: 'dateAdded',
  sellingPrices: 'effectiveFrom',
  invoices: 'createdAt',
  invoiceLines: 'invoiceId',
}

const NUMBER_FIELDS = new Set([
  'buyingRate',
  'quantity',
  'sellingPrice',
  'totalAmount',
  'unitPrice',
  'subtotal',
  'unitBuyingCostAtSale',
  'totalCostAtSale',
])

const BOOLEAN_FIELDS = new Set(['_deleted', 'isPriceModified'])

function parseCell(key: string, value: string): unknown {
  if (value === '' || value === undefined || value === null) return undefined

  if (BOOLEAN_FIELDS.has(key)) {
    return value === 'true'
  }

  if (NUMBER_FIELDS.has(key)) {
    const num = Number(value)
    return Number.isFinite(num) ? num : undefined
  }

  if (key === 'aliases') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  return value
}

function rowToRecord(
  row: string[],
  headerIndexes: Map<string, number>,
): Record<string, unknown> {
  const record: Record<string, unknown> = {}

  for (const [col, index] of headerIndexes.entries()) {
    const rawValue = index < row.length ? row[index] : ''
    const parsed = parseCell(col, rawValue)
    if (parsed !== undefined) {
      record[col] = parsed
    }
  }

  return record
}

function getHeaderIndexes(headerRow: string[]): Map<string, number> {
  const indexes = new Map<string, number>()
  for (let i = 0; i < headerRow.length; i++) {
    const col = headerRow[i]?.trim()
    if (col) indexes.set(col, i)
  }
  return indexes
}

function isRemoteNewer(
  local: Record<string, unknown>,
  remote: Record<string, unknown>,
  timestampField: string,
): boolean {
  const localTs = local[timestampField] as string | undefined
  const remoteTs = remote[timestampField] as string | undefined

  if (!localTs || !remoteTs) return true
  return remoteTs > localTs
}

interface PullTableResult {
  inserted: number
  updated: number
  skipped: number
  errors: string[]
}

async function pullTable(
  tableName: SyncTableName,
  sheetName: string,
): Promise<PullTableResult> {
  const result: PullTableResult = {
    inserted: 0,
    updated: 0,
    skipped: 0,
    errors: [],
  }

  const rows = await readSheet(sheetName)
  if (rows.length <= 1) return result

  const headerRow = rows[0]
  const headerIndexes = getHeaderIndexes(headerRow)
  const idIndex = headerIndexes.get('id')

  if (idIndex === undefined) {
    result.errors.push(`${sheetName}: no 'id' column found in header`)
    return result
  }

  const tsField = TIMESTAMP_FIELDS[tableName]
  const table = db.table(tableName)

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]
    const recordId = row[idIndex]?.trim()
    if (!recordId) continue

    try {
      const remote = rowToRecord(row, headerIndexes)
      remote.id = recordId

      const local = await table.get(recordId)

      if (!local) {
        await table.add(remote)
        result.inserted++
      } else if (
        isRemoteNewer(local as Record<string, unknown>, remote, tsField)
      ) {
        await table.update(recordId, remote)
        result.updated++
      } else {
        result.skipped++
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      result.errors.push(`${sheetName} row ${i + 1}: ${message}`)
    }
  }

  return result
}

export interface PullSyncResult {
  tables: Record<string, PullTableResult>
  totalInserted: number
  totalUpdated: number
  totalSkipped: number
  totalErrors: number
}

export async function pullSync(): Promise<PullSyncResult> {
  const existingSheets = await getSheetNames()
  const tables: Record<string, PullTableResult> = {}
  let totalInserted = 0
  let totalUpdated = 0
  let totalSkipped = 0
  let totalErrors = 0

  for (const sheetName of existingSheets) {
    const tableName = SHEET_TO_TABLE[sheetName]
    if (!tableName) continue

    try {
      const result = await pullTable(tableName, sheetName)
      tables[sheetName] = result
      totalInserted += result.inserted
      totalUpdated += result.updated
      totalSkipped += result.skipped
      totalErrors += result.errors.length
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      tables[sheetName] = {
        inserted: 0,
        updated: 0,
        skipped: 0,
        errors: [message],
      }
      totalErrors++
    }
  }

  console.log(
    `[pullSync] Inserted ${totalInserted}, updated ${totalUpdated}, skipped ${totalSkipped}, errors ${totalErrors}.`,
  )

  return { tables, totalInserted, totalUpdated, totalSkipped, totalErrors }
}
