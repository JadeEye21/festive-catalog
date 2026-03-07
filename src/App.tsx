import { Button } from '@/components/ui/button'

function App() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-4">
      <div className="w-full rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="mb-3 text-3xl font-semibold text-slate-900">
          Festive Catalog
        </h1>
        <p className="mb-6 text-slate-600">
          Project foundation is ready. Next PBIs will add inventory, pricing,
          invoices, and analytics.
        </p>
        <Button type="button">shadcn Button Smoke Test</Button>
      </div>
    </main>
  )
}

export default App
