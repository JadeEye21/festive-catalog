import type { HTMLAttributes } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { navItems as allNavItems } from './navConfig'

const navItems = allNavItems.filter((item) => !item.sidebarOnly)

type BottomNavProps = HTMLAttributes<HTMLElement>

export function BottomNav({ className }: BottomNavProps) {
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
      className={cn(
        'fixed inset-x-0 bottom-0 z-50 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur',
        className,
      )}
    >
      <div className="mx-auto w-full max-w-3xl px-4">
        <ul className="relative grid h-16 grid-cols-5 items-center landscape:h-12">
          <div
            className="pointer-events-none absolute bottom-1.5 left-0 top-1.5 w-1/5 rounded-xl bg-emerald-600 shadow-md transition-transform duration-300 ease-out will-change-transform landscape:bottom-1 landscape:top-1"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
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
                    'inline-flex h-12 w-full max-w-[92px] flex-col items-center justify-center rounded-xl px-2 text-[11px] font-semibold transition-colors landscape:h-10 landscape:flex-row landscape:gap-1.5',
                    isActive ? 'text-white' : 'text-muted-foreground',
                    isPrimary &&
                      !isActive &&
                      'bg-emerald-50 text-emerald-700 shadow-sm ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:ring-emerald-800',
                  )}
                  to={to}
                >
                  <Icon className="mb-0.5 size-5 landscape:mb-0 landscape:size-4" />
                  <span className="leading-none landscape:hidden">{label}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
