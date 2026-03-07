import { cn } from '@/lib/utils'
import type { PaymentMethod } from '@/types/models'

interface PaymentMethodBadgeProps {
  method: PaymentMethod
  className?: string
}

function methodClasses(method: PaymentMethod) {
  if (method === 'UPI') {
    return 'border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
  }

  if (method === 'CASH') {
    return 'border-blue-300 bg-blue-100 text-blue-800 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-300'
  }

  return 'border-purple-300 bg-gradient-to-r from-emerald-100 to-blue-100 text-purple-800 dark:border-purple-700 dark:from-emerald-950 dark:to-blue-950 dark:text-purple-300'
}

export function PaymentMethodBadge({
  method,
  className,
}: PaymentMethodBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex min-h-7 items-center rounded-full border px-3 text-xs font-semibold tracking-wide',
        methodClasses(method),
        className,
      )}
    >
      {method}
    </span>
  )
}
