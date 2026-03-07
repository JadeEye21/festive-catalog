import {
  CircleDollarSign,
  Grid2X2,
  House,
  Package,
  ReceiptIndianRupee,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { NavLink } from 'react-router-dom'

import { cn } from '@/lib/utils'

interface NavItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string }>
  isPrimary?: boolean
}

const navItems: NavItem[] = [
  { to: '/', label: 'Home', icon: House },
  { to: '/stock', label: 'Stock', icon: Package },
  { to: '/sale', label: 'New Sale', icon: ReceiptIndianRupee, isPrimary: true },
  { to: '/prices', label: 'Prices', icon: CircleDollarSign },
  { to: '/catalog', label: 'Catalog', icon: Grid2X2 },
]

export function BottomNav() {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-white/95 backdrop-blur"
    >
      <ul className="mx-auto grid h-20 w-full max-w-3xl grid-cols-5 items-center gap-1 px-2">
        {navItems.map(({ to, label, icon: Icon, isPrimary }) => (
          <li className="flex justify-center" key={to}>
            <NavLink
              className={({ isActive }) =>
                cn(
                  'inline-flex min-h-12 min-w-12 flex-col items-center justify-center rounded-md px-2 text-[11px] font-medium transition-colors',
                  isPrimary
                    ? cn(
                        'h-14 w-16 rounded-xl bg-emerald-600 text-white shadow-md',
                        'hover:bg-emerald-500',
                        isActive && 'bg-emerald-700 ring-2 ring-emerald-200',
                      )
                    : cn(
                        'text-slate-500 hover:bg-slate-100',
                        isActive && 'bg-slate-100 text-slate-900',
                      ),
                )
              }
              to={to}
            >
              <Icon className={cn('mb-1 size-4', isPrimary && 'size-5')} />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
