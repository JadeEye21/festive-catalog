import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  subtitle?: string
  action?: ReactNode
  className?: string
  subtitleClassName?: string
}

export function PageHeader({
  title,
  subtitle,
  action,
  className,
  subtitleClassName,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'mb-4 flex flex-wrap items-start justify-between gap-3',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-xl font-bold text-foreground">{title}</h1>
        {subtitle ? (
          <p
            className={cn(
              'mt-0.5 line-clamp-2 text-xs text-muted-foreground',
              subtitleClassName,
            )}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  )
}
