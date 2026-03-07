import { Menu, X } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { navItems } from './navConfig'

function isPathActive(pathname: string, to: string): boolean {
  if (to === '/') {
    return pathname === '/' || pathname === '/home'
  }

  return pathname.startsWith(to)
}

interface SidebarNavProps {
  collapsed: boolean
  showLabels: boolean
  onToggle: () => void
}

export function SidebarNav({
  collapsed,
  showLabels,
  onToggle,
}: SidebarNavProps) {
  const location = useLocation()

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky top-6 h-[calc(100vh-3rem)]"
    >
      <div className="h-full rounded-xl border bg-card p-3 shadow-sm">
        <div className="mb-4">
          <button
            className={cn(
              'relative h-14 rounded-xl text-foreground transition-colors hover:bg-muted',
              collapsed
                ? 'inline-flex w-14 items-center justify-center'
                : 'grid w-full grid-cols-[56px_minmax(0,1fr)] items-center',
            )}
            onClick={onToggle}
            title={collapsed ? 'Expand menu' : 'Collapse menu'}
            type="button"
          >
            <div className="relative mx-auto size-7 shrink-0">
              <Menu
                className={cn(
                  'absolute inset-0 size-7 transition-all duration-200',
                  collapsed
                    ? 'rotate-0 scale-100 opacity-100'
                    : 'rotate-90 scale-75 opacity-0',
                )}
              />
              <X
                className={cn(
                  'absolute inset-0 size-7 transition-all duration-200',
                  collapsed
                    ? '-rotate-90 scale-75 opacity-0'
                    : 'rotate-0 scale-100 opacity-100',
                )}
              />
            </div>
            {!collapsed && showLabels && (
              <span className="text-left text-base font-semibold leading-none">
                Menu
              </span>
            )}
          </button>
        </div>
        <ul
          className={cn(
            'flex h-[calc(100%-4rem)] flex-col gap-3',
            collapsed ? 'justify-start' : 'justify-start',
          )}
        >
          {navItems.map(({ to, label, icon: Icon, isPrimary }) => {
            const active = isPathActive(location.pathname, to)

            return (
              <li className="w-full" key={to}>
                <NavLink
                  className={cn(
                    'min-h-14 rounded-xl text-base font-semibold transition-colors',
                    collapsed
                      ? 'inline-flex h-14 w-14 items-center justify-center'
                      : 'grid w-full grid-cols-[56px_minmax(0,1fr)] items-center',
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-foreground hover:bg-muted',
                    isPrimary &&
                      !active &&
                      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
                  )}
                  title={label}
                  to={to}
                >
                  <Icon className="mx-auto size-7 shrink-0" />
                  {!collapsed && showLabels && (
                    <span className="block whitespace-nowrap text-left text-base leading-none">
                      {label}
                    </span>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
