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
      <ul className="relative mx-auto grid h-20 w-full max-w-3xl grid-cols-5 items-center">
        <div
          className="pointer-events-none absolute bottom-2 top-2 w-1/5 rounded-xl bg-emerald-600 shadow-md transition-[left] duration-300 ease-out"
          style={{ left: `${activeIndex * 20}%` }}
        />
        {navItems.map(({ to, label, icon: Icon, isPrimary }) => {
          const isActive = isPathActive(to)

          return (
            <li
              className="z-10 flex h-full items-center justify-center px-1"
              key={to}
            >
              <NavLink
                className={cn(
                  'inline-flex h-16 w-full max-w-[92px] flex-col items-center justify-center rounded-xl px-2 text-[14px] font-semibold transition-colors',
                  isActive ? 'text-white' : 'text-slate-600',
                  isPrimary &&
                    !isActive &&
                    'bg-emerald-50 text-emerald-700 shadow-sm ring-1 ring-emerald-200',
                )}
                to={to}
              >
                <Icon className="mb-1 size-7" />
                <span className="leading-none">{label}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
