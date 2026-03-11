import { db } from '@/db/database'

export type SyncOperation = 'create' | 'update' | 'delete'
export type SyncStatus = 'pending' | 'synced' | 'failed'
export type SyncTableName =
  | 'items'
  | 'stockEntries'
  | 'sellingPrices'
  | 'invoices'
  | 'invoiceLines'

export interface SyncQueueEntry {
  id: string
  tableName: SyncTableName
  recordId: string
  operation: SyncOperation
  timestamp: string
  status: SyncStatus
}

export async function logSyncChange(
  tableName: SyncTableName,
  recordId: string,
  operation: SyncOperation,
): Promise<void> {
  const entry: SyncQueueEntry = {
    id: crypto.randomUUID(),
    tableName,
    recordId,
    operation,
    timestamp: new Date().toISOString(),
    status: 'pending',
  }

  await db.syncQueue.add(entry)
}

export async function logSyncChanges(
  entries: Array<{
    tableName: SyncTableName
    recordId: string
    operation: SyncOperation
  }>,
): Promise<void> {
  const now = new Date().toISOString()
  const records: SyncQueueEntry[] = entries.map((entry) => ({
    id: crypto.randomUUID(),
    tableName: entry.tableName,
    recordId: entry.recordId,
    operation: entry.operation,
    timestamp: now,
    status: 'pending' as SyncStatus,
  }))

  await db.syncQueue.bulkAdd(records)
}

export async function getPendingChanges(): Promise<SyncQueueEntry[]> {
  return db.syncQueue.where('status').equals('pending').sortBy('timestamp')
}

export async function markSynced(ids: string[]): Promise<void> {
  await db.syncQueue.bulkUpdate(
    ids.map((id) => ({ key: id, changes: { status: 'synced' as SyncStatus } })),
  )
}

export async function markFailed(ids: string[]): Promise<void> {
  await db.syncQueue.bulkUpdate(
    ids.map((id) => ({
      key: id,
      changes: { status: 'failed' as SyncStatus },
    })),
  )
}

export async function clearSyncedEntries(): Promise<number> {
  const synced = await db.syncQueue
    .where('status')
    .equals('synced')
    .primaryKeys()
  await db.syncQueue.bulkDelete(synced)
  return synced.length
}
