import type { ReactNode } from 'react'
import { useCallback, useMemo, useState } from 'react'

import { cn } from '@/lib/utils'

import { ToastContext, type ToastVariant } from './toastContext'

interface ToastItem {
  id: string
  message: string
  variant: ToastVariant
}

const AUTO_DISMISS_MS = 3000

function toastVariantClasses(variant: ToastVariant) {
  if (variant === 'success')
    return 'border-emerald-600 bg-emerald-50 text-emerald-800'
  if (variant === 'error') return 'border-red-600 bg-red-50 text-red-800'
  return 'border-orange-600 bg-orange-50 text-orange-800'
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'success') => {
      const id = crypto.randomUUID()
      setToasts((current) => [...current, { id, message, variant }])

      window.setTimeout(() => {
        dismissToast(id)
      }, AUTO_DISMISS_MS)
    },
    [dismissToast],
  )

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed top-4 left-1/2 z-[70] flex w-[min(92vw,360px)] -translate-x-1/2 flex-col gap-2 lg:top-4 lg:right-4 lg:left-auto lg:translate-x-0">
        {toasts.map((toast) => (
          <div
            className={cn(
              'pointer-events-auto rounded-lg border-l-4 px-4 py-3 text-sm font-medium shadow-md',
              toastVariantClasses(toast.variant),
            )}
            key={toast.id}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
