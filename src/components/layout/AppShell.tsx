import { Outlet } from 'react-router-dom'

import { BottomNav } from '@/components/layout/BottomNav'

export function AppShell() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        <header className="mb-6 rounded-xl border bg-white p-4 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">
            Festive Catalog
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            PBI-03B: bottom navigation with active states
          </p>
        </header>
        <Outlet />
      </div>
      <BottomNav />
    </main>
  )
}
