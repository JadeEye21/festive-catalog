import {
  Check,
  CloudOff,
  Loader2,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react'

import { type SyncState } from '@/hooks/useSync'

interface SyncButtonProps {
  state: SyncState
  pendingCount: number
  lastSyncAt: string | null
  onSync: () => void
}

function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime()
  const minutes = Math.floor(diff / 60_000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export function SyncButton({
  state,
  pendingCount,
  lastSyncAt,
  onSync,
}: SyncButtonProps) {
  const isSyncing = state === 'syncing'
  const isConfigured = state !== 'not-configured'

  return (
    <button
      className="relative inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border bg-card text-foreground transition-colors hover:bg-muted disabled:opacity-50"
      disabled={isSyncing || !isConfigured}
      onClick={onSync}
      title={getTitle(state, pendingCount, lastSyncAt)}
      type="button"
    >
      {state === 'syncing' ? (
        <Loader2 className="size-5 animate-spin text-blue-500" />
      ) : state === 'error' ? (
        <TriangleAlert className="size-5 text-red-500" />
      ) : state === 'not-configured' ? (
        <CloudOff className="size-5 text-muted-foreground" />
      ) : pendingCount > 0 ? (
        <RefreshCw className="size-5 text-amber-500" />
      ) : (
        <Check className="size-5 text-emerald-500" />
      )}

      {pendingCount > 0 && state !== 'syncing' ? (
        <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
          {pendingCount > 99 ? '99+' : pendingCount}
        </span>
      ) : null}
    </button>
  )
}

function getTitle(
  state: SyncState,
  pendingCount: number,
  lastSyncAt: string | null,
): string {
  if (state === 'not-configured') return 'Sync not configured'
  if (state === 'syncing') return 'Syncing...'
  if (state === 'error') return 'Sync failed — tap to retry'

  const parts: string[] = []
  if (pendingCount > 0) {
    parts.push(`${pendingCount} pending`)
  }
  if (lastSyncAt) {
    parts.push(`Last sync: ${formatRelativeTime(lastSyncAt)}`)
  }
  return parts.length > 0 ? parts.join(' · ') : 'Tap to sync'
}
