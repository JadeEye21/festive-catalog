import { TrendingDown, TrendingUp } from 'lucide-react'

import { cn } from '@/lib/utils'

type StatTone = 'default' | 'revenue' | 'cost' | 'profit' | 'loss'

interface StatCardProps {
  label: string
  value: string
  trend?: number
  tone?: StatTone
  className?: string
}

function toneClasses(tone: StatTone) {
  if (tone === 'revenue' || tone === 'profit') return 'border-emerald-500'
  if (tone === 'cost' || tone === 'loss') return 'border-red-500'
  return 'border-border'
}

export function StatCard({
  label,
  value,
  trend,
  tone = 'default',
  className,
}: StatCardProps) {
  const hasTrend = typeof trend === 'number'
  const isPositive = hasTrend && trend >= 0

  return (
    <div
      className={cn(
        'rounded-xl border-l-4 bg-card p-4 shadow-sm',
        toneClasses(tone),
        className,
      )}
    >
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
      {hasTrend ? (
        <div
          className={cn(
            'mt-2 inline-flex items-center gap-1 text-xs font-semibold',
            isPositive
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-red-700 dark:text-red-400',
          )}
        >
          {isPositive ? (
            <TrendingUp className="size-3.5" />
          ) : (
            <TrendingDown className="size-3.5" />
          )}
          {Math.abs(trend)}%
        </div>
      ) : null}
    </div>
  )
}
