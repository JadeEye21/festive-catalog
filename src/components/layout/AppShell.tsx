import { Outlet } from 'react-router-dom'

import { BottomNav } from '@/components/layout/BottomNav'
import { SidebarNav } from '@/components/layout/SidebarNav'

export function AppShell() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6">
          <aside className="hidden lg:block">
            <SidebarNav />
          </aside>

          <section className="pb-28 lg:pb-8">
            <header className="mb-6 rounded-xl border bg-white p-4 shadow-sm">
              <h1 className="text-2xl font-semibold text-slate-900">
                Festive Catalog
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                PBI-03C: responsive navigation (mobile bottom + desktop sidebar)
              </p>
            </header>
            <Outlet />
          </section>
        </div>
      </div>
      <BottomNav className="lg:hidden" />
    </main>
  )
}
