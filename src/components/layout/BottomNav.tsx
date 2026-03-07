import {
  CircleDollarSign,
  Grid2X2,
  House,
  Package,
  ReceiptIndianRupee,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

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
  const location = useLocation()

  const isPathActive = (to: string): boolean => {
    if (to === '/') {
      return location.pathname === '/' || location.pathname === '/home'
    }

    return location.pathname.startsWith(to)
  }

  const activeIndex = Math.max(
    0,
    navItems.findIndex((item) => isPathActive(item.to)),
  )

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-white/95 backdrop-blur"
    >
      <ul className="relative mx-auto grid h-20 w-full max-w-3xl grid-cols-5 items-center px-1">
        <div
          className="pointer-events-none absolute bottom-2 left-1 top-2 w-[calc(20%-0.5rem)] rounded-xl bg-emerald-600 shadow-md transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
        {navItems.map(({ to, label, icon: Icon, isPrimary }) => {
          const isActive = isPathActive(to)

          return (
            <li className="z-10 flex justify-center" key={to}>
              <NavLink
                className={cn(
                  'inline-flex min-h-12 min-w-12 flex-col items-center justify-center rounded-xl px-2 text-[11px] font-semibold transition-colors',
                  isActive ? 'text-white' : 'text-slate-600',
                  isPrimary &&
                    'border-2 border-emerald-700/50 bg-white/60 ring-2 ring-emerald-200/70',
                )}
                to={to}
              >
                <Icon className={cn('mb-1 size-4', isPrimary && 'size-5')} />
                <span>{label}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
