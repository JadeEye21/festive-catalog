import { Loader2 } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { AppShell } from '@/components/layout/AppShell'
import { ToastProvider } from '@/components/shared/ToastNotification'
import { NotFoundScreen } from '@/screens/NotFoundScreen'

const HomeScreen = lazy(() =>
  import('@/screens/HomeScreen').then((m) => ({ default: m.HomeScreen })),
)
const StockScreen = lazy(() =>
  import('@/screens/StockScreen').then((m) => ({ default: m.StockScreen })),
)
const SplitStockScreen = lazy(() =>
  import('@/screens/SplitStockScreen').then((m) => ({
    default: m.SplitStockScreen,
  })),
)
const PricesScreen = lazy(() =>
  import('@/screens/PricesScreen').then((m) => ({ default: m.PricesScreen })),
)
const SaleScreen = lazy(() =>
  import('@/screens/SaleScreen').then((m) => ({ default: m.SaleScreen })),
)
const CatalogScreen = lazy(() =>
  import('@/screens/CatalogScreen').then((m) => ({
    default: m.CatalogScreen,
  })),
)
const InvoicesScreen = lazy(() =>
  import('@/screens/InvoicesScreen').then((m) => ({
    default: m.InvoicesScreen,
  })),
)
const InvoiceDetailScreen = lazy(() =>
  import('@/screens/InvoiceDetailScreen').then((m) => ({
    default: m.InvoiceDetailScreen,
  })),
)
const SettingsScreen = lazy(() =>
  import('@/screens/SettingsScreen').then((m) => ({
    default: m.SettingsScreen,
  })),
)

function ScreenLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
    </div>
  )
}

function App() {
  return (
    <ToastProvider>
      <Suspense fallback={<ScreenLoader />}>
        <Routes>
          <Route element={<AppShell />} path="/">
            <Route element={<HomeScreen />} index />
            <Route element={<StockScreen />} path="stock" />
            <Route element={<SplitStockScreen />} path="stock/split/:entryId" />
            <Route element={<PricesScreen />} path="prices" />
            <Route element={<SaleScreen />} path="sale" />
            <Route element={<CatalogScreen />} path="catalog" />
            <Route element={<InvoicesScreen />} path="invoices" />
            <Route element={<InvoiceDetailScreen />} path="invoices/:id" />
            <Route element={<SettingsScreen />} path="settings" />
          </Route>
          <Route element={<Navigate replace to="/" />} path="/home" />
          <Route element={<NotFoundScreen />} path="*" />
        </Routes>
      </Suspense>
    </ToastProvider>
  )
}

export default App
