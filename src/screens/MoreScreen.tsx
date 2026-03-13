import { CircleDollarSign, FileText, Grid2X2, Settings } from 'lucide-react'
import type { ComponentType } from 'react'
import { Link } from 'react-router-dom'

import { PageHeader } from '@/components/shared'

interface MoreMenuItem {
  to: string
  label: string
  description: string
  icon: ComponentType<{ className?: string }>
  prominent?: boolean
}

const menuItems: MoreMenuItem[] = [
  {
    to: '/invoices',
    label: 'History',
    description: 'View invoices and past sales',
    icon: FileText,
    prominent: true,
  },
  {
    to: '/prices',
    label: 'Prices',
    description: 'Set selling prices per item',
    icon: CircleDollarSign,
  },
  {
    to: '/catalog',
    label: 'Catalog',
    description: 'Manage items and categories',
    icon: Grid2X2,
  },
  {
    to: '/settings',
    label: 'Settings',
    description: 'Sync and app configuration',
    icon: Settings,
  },
]

export function MoreScreen() {
  return (
    <section className="space-y-4 pb-4">
      <PageHeader title="More" subtitle="Additional tools and screens." />

      <div className="grid grid-cols-2 gap-2.5">
        {menuItems.map(({ to, label, description, icon: Icon, prominent }) => (
          <Link
            className={
              prominent
                ? 'col-span-2 flex items-center gap-3 rounded-xl border-l-4 border-emerald-500 bg-card p-3 shadow-sm transition-colors hover:bg-muted/50'
                : 'flex flex-col items-center justify-center gap-1.5 rounded-xl border bg-card p-3 shadow-sm transition-colors hover:bg-muted/50'
            }
            key={to}
            to={to}
          >
            <div
              className={
                prominent
                  ? 'flex size-12 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950'
                  : ''
              }
            >
              <Icon
                className={
                  prominent
                    ? 'size-6 text-emerald-700 dark:text-emerald-400'
                    : 'size-6 text-muted-foreground'
                }
              />
            </div>
            <div className={prominent ? 'min-w-0' : 'text-center'}>
              <p className="text-base font-semibold text-foreground">{label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
