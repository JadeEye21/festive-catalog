import { useCallback, useEffect, useRef, useState } from 'react'

import { db } from '@/db/database'
import { getSyncConfig } from '@/services/googleAuth'
import { ensureSpreadsheetSetup } from '@/services/sheetsSetup'
import { pullSync } from '@/services/syncPull'
import { pushSync } from '@/services/syncPush'

export type SyncState = 'idle' | 'syncing' | 'error' | 'not-configured'

const AUTO_SYNC_INTERVAL_MS = 5 * 60 * 1000
const LAST_SYNC_KEY = 'last-sync-timestamp'

export function useSync() {
  const [state, setState] = useState<SyncState>(() =>
    getSyncConfig().isConfigured ? 'idle' : 'not-configured',
  )
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(() =>
    localStorage.getItem(LAST_SYNC_KEY),
  )
  const [pendingCount, setPendingCount] = useState(0)
  const [lastError, setLastError] = useState<string | null>(null)
  const isSyncingRef = useRef(false)

  const refreshPendingCount = useCallback(async () => {
    try {
      const count = await db.syncQueue.where('status').equals('pending').count()
      setPendingCount(count)
    } catch {
      setPendingCount(0)
    }
  }, [])

  const runSync = useCallback(async (): Promise<boolean> => {
    const config = getSyncConfig()
    if (!config.isConfigured) {
      setState('not-configured')
      return false
    }

    if (isSyncingRef.current) return false
    isSyncingRef.current = true
    setState('syncing')
    setLastError(null)

    try {
      await ensureSpreadsheetSetup()
      const pushResult = await pushSync()
      const pullResult = await pullSync()

      const now = new Date().toISOString()
      localStorage.setItem(LAST_SYNC_KEY, now)
      setLastSyncAt(now)
      setState('idle')
      await refreshPendingCount()

      console.log(
        `[sync] Push: ${pushResult.succeeded}/${pushResult.processed}. Pull: inserted ${pullResult.totalInserted}, updated ${pullResult.totalUpdated}.`,
      )

      return pushResult.failed === 0 && pullResult.totalErrors === 0
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sync failed'
      setLastError(message)
      setState('error')
      console.error('[sync] Error:', message)
      return false
    } finally {
      isSyncingRef.current = false
    }
  }, [refreshPendingCount])

  useEffect(() => {
    void refreshPendingCount()
    const id = setInterval(() => void refreshPendingCount(), 10_000)
    return () => clearInterval(id)
  }, [refreshPendingCount])

  useEffect(() => {
    const config = getSyncConfig()
    if (!config.isConfigured) return

    const id = setInterval(() => {
      if (navigator.onLine && !isSyncingRef.current) {
        void runSync()
      }
    }, AUTO_SYNC_INTERVAL_MS)

    return () => clearInterval(id)
  }, [runSync])

  return {
    state,
    lastSyncAt,
    pendingCount,
    lastError,
    runSync,
  }
}
