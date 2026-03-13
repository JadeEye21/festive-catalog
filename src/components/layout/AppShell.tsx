import { Moon, Settings, Sun } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'

import { BottomNav } from '@/components/layout/BottomNav'
import { SidebarNav } from '@/components/layout/SidebarNav'
import { SyncButton } from '@/components/shared/SyncButton'
import { useToast } from '@/components/shared/useToast'
import { useSync } from '@/hooks/useSync'
import { useTheme } from '@/hooks/useTheme'

export function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [showSidebarLabels, setShowSidebarLabels] = useState(!sidebarCollapsed)

  const toggleSidebar = () => {
    setSidebarCollapsed((current) => {
      setShowSidebarLabels(current)
      return !current
    })
  }

  const { toggle: toggleTheme } = useTheme()
  const { state: syncState, pendingCount, lastSyncAt, runSync } = useSync()
  const { showToast } = useToast()

  const handleSync = async () => {
    const success = await runSync()
    showToast(
      success ? 'Sync complete.' : 'Sync finished with issues.',
      success ? 'success' : 'warning',
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-6xl px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-8">
        <div className="landscape:flex landscape:gap-6 lg:flex lg:gap-6">
          <aside
            className="hidden shrink-0 transition-[width] duration-200 landscape:block lg:block"
            style={{ width: sidebarCollapsed ? 'fit-content' : '188px' }}
          >
            <SidebarNav
              collapsed={sidebarCollapsed}
              showLabels={showSidebarLabels}
              onToggle={toggleSidebar}
            />
          </aside>

          <section className="min-w-0 flex-1 pb-24 landscape:pb-8 lg:pb-8">
            <header className="mb-6 rounded-xl border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-lg font-semibold text-foreground">
                    Ruchkar Udyog
                  </h1>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    Inventory and Sales Tracker
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SyncButton
                    lastSyncAt={lastSyncAt}
                    onSync={() => void handleSync()}
                    pendingCount={pendingCount}
                    state={syncState}
                  />
                  <Link
                    className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border bg-card text-foreground transition-colors hover:bg-muted"
                    title="Settings"
                    to="/settings"
                  >
                    <Settings className="size-5" />
                  </Link>
                  <button
                    className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border bg-card text-foreground transition-colors hover:bg-muted"
                    onClick={toggleTheme}
                    title="Toggle dark mode"
                    type="button"
                  >
                    <Sun className="size-5 rotate-0 scale-100 transition-transform dark:rotate-90 dark:scale-0" />
                    <Moon className="absolute size-5 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
                  </button>
                </div>
              </div>
            </header>
            <Outlet />
          </section>
        </div>
      </div>
      <BottomNav className="landscape:hidden lg:hidden" />
    </main>
  )
}
