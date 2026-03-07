import { NavLink, useLocation } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { navItems } from './navConfig'

function isPathActive(pathname: string, to: string): boolean {
  if (to === '/') {
    return pathname === '/' || pathname === '/home'
  }

  return pathname.startsWith(to)
}

export function SidebarNav() {
  const location = useLocation()

  return (
    <nav aria-label="Primary navigation" className="sticky top-6">
      <div className="rounded-xl border bg-white p-3 shadow-sm">
        <ul className="space-y-2">
          {navItems.map(({ to, label, icon: Icon, isPrimary }) => {
            const active = isPathActive(location.pathname, to)

            return (
              <li key={to}>
                <NavLink
                  className={cn(
                    'flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors',
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100',
                    isPrimary && !active && 'bg-emerald-50 text-emerald-700',
                  )}
                  to={to}
                >
                  <Icon className="size-5" />
                  <span>{label}</span>
                </NavLink>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
