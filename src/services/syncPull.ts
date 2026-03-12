import { db } from '@/db/database'
import { type SyncTableName } from '@/db/syncQueue'
import { findDuplicateItem } from '@/lib/dedup'
import { generateSearchAliases } from '@/lib/searchAliases'
import { getSheetNames, readSheet, writeRows } from '@/services/sheetsClient'
import { TABLE_CONFIGS } from '@/services/syncPush'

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

function autoFillRecord(
  tableName: SyncTableName,
  record: Record<string, unknown>,
): { filled: Record<string, unknown>; wasAutoFilled: boolean } {
  let wasAutoFilled = false
  const now = new Date().toISOString()

  if (!record.id) {
    record.id = crypto.randomUUID()
    wasAutoFilled = true
  }

  if (tableName === 'items') {
    if (!record.createdAt) {
      record.createdAt = now
      wasAutoFilled = true
    }
    if (!record.updatedAt) {
      record.updatedAt = now
      wasAutoFilled = true
    }
    if (!record.unit) {
      record.unit = 'flexible'
      wasAutoFilled = true
    }
    if (
      !record.aliases ||
      (Array.isArray(record.aliases) && record.aliases.length === 0)
    ) {
      const name = (record.name as string) ?? ''
      record.aliases = name ? generateSearchAliases(name, []) : []
      wasAutoFilled = true
    }
  }

  if (tableName === 'stockEntries') {
    if (!record.dateAdded) {
      record.dateAdded = now
      wasAutoFilled = true
    }
  }

  if (tableName === 'sellingPrices') {
    if (!record.effectiveFrom) {
      record.effectiveFrom = now
      wasAutoFilled = true
    }
  }

  if (tableName === 'invoices') {
    if (!record.date) {
      record.date = now
      wasAutoFilled = true
    }
    if (!record.createdAt) {
      record.createdAt = now
      wasAutoFilled = true
    }
    if (!record.paymentMethod) {
      record.paymentMethod = 'CASH'
      wasAutoFilled = true
    }
  }

  return { filled: record, wasAutoFilled }
}

function hasMinimumData(
  tableName: SyncTableName,
  record: Record<string, unknown>,
): boolean {
  if (tableName === 'items') return !!record.name
  if (tableName === 'stockEntries')
    return !!record.itemId && !!record.buyingRate && !!record.quantity
  if (tableName === 'sellingPrices')
    return !!record.itemId && record.sellingPrice !== undefined
  if (tableName === 'invoices') return !!record.customerName
  if (tableName === 'invoiceLines') return !!record.invoiceId && !!record.itemId
  return false
}

interface PullTableResult {
  inserted: number
  updated: number
  skipped: number
  autoFilled: number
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
    autoFilled: 0,
    errors: [],
  }

  const rows = await readSheet(sheetName)
  if (rows.length <= 1) return result

  const headerRow = rows[0]
  const headerIndexes = getHeaderIndexes(headerRow)

  const tsField = TIMESTAMP_FIELDS[tableName]
  const table = db.table(tableName)

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]
    const isEmptyRow = row.every((cell) => !cell?.trim())
    if (isEmptyRow) continue

    try {
      const remote = rowToRecord(row, headerIndexes)

      if (!hasMinimumData(tableName, remote)) continue

      const { filled, wasAutoFilled } = autoFillRecord(tableName, remote)
      const recordId = filled.id as string

      const local = await table.get(recordId)

      if (!local) {
        if (tableName === 'items' && filled.name) {
          const aliases = (filled.aliases as string[]) ?? []
          const dup = await findDuplicateItem(
            filled.name as string,
            aliases,
            recordId,
          )
          if (dup) {
            result.skipped++
            continue
          }
        }

        await table.add(filled)
        result.inserted++
        if (wasAutoFilled) {
          const config = TABLE_CONFIGS[tableName]
          if (config) {
            const rowData = config.columns.map((col) => {
              const val = filled[col]
              if (val === undefined || val === null) return ''
              if (Array.isArray(val)) return JSON.stringify(val)
              if (typeof val === 'boolean') return String(val)
              return String(val)
            })
            await writeRows(sheetName, i + 1, [rowData])
          }
          result.autoFilled++
        }
      } else if (
        isRemoteNewer(local as Record<string, unknown>, filled, tsField)
      ) {
        await table.update(recordId, filled)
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
  totalAutoFilled: number
  totalErrors: number
}

export async function pullSync(): Promise<PullSyncResult> {
  const existingSheets = await getSheetNames()
  const tables: Record<string, PullTableResult> = {}
  let totalInserted = 0
  let totalUpdated = 0
  let totalSkipped = 0
  let totalAutoFilled = 0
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
      totalAutoFilled += result.autoFilled
      totalErrors += result.errors.length
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      tables[sheetName] = {
        inserted: 0,
        updated: 0,
        skipped: 0,
        autoFilled: 0,
        errors: [message],
      }
      totalErrors++
    }
  }

  console.log(
    `[pullSync] Inserted ${totalInserted} (${totalAutoFilled} auto-filled), updated ${totalUpdated}, skipped ${totalSkipped}, errors ${totalErrors}.`,
  )

  return {
    tables,
    totalInserted,
    totalUpdated,
    totalSkipped,
    totalAutoFilled,
    totalErrors,
  }
}
