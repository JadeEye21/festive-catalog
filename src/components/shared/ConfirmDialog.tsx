import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  confirmVariant?: 'default' | 'danger'
  onConfirm: () => void
  onCancel: () => void
  icon?: ReactNode
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'default',
  onConfirm,
  onCancel,
  icon,
}: ConfirmDialogProps) {
  if (!open) return null

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
    >
      <div className="w-full max-w-md rounded-xl bg-card p-5 shadow-lg">
        <div className="mb-4 flex items-start gap-3">
          {icon ? (
            <div className="mt-0.5 text-muted-foreground">{icon}</div>
          ) : null}
          <div>
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{message}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            className="min-h-12 flex-1 rounded-lg border px-4 text-base font-semibold transition-colors hover:bg-muted"
            onClick={onCancel}
            type="button"
          >
            {cancelLabel}
          </button>
          <button
            className={cn(
              'min-h-12 flex-1 rounded-lg px-4 text-base font-semibold text-white transition-colors',
              confirmVariant === 'danger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-emerald-600 hover:bg-emerald-700',
            )}
            onClick={onConfirm}
            type="button"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
