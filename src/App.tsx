import { Loader2, RefreshCw } from 'lucide-react'
import type { ErrorInfo, ReactNode } from 'react'
import { Component, lazy, Suspense } from 'react'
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
const MoreScreen = lazy(() =>
  import('@/screens/MoreScreen').then((m) => ({ default: m.MoreScreen })),
)
const OrdersScreen = lazy(() =>
  import('@/screens/OrdersScreen').then((m) => ({
    default: m.OrdersScreen,
  })),
)

function ScreenLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
    </div>
  )
}

interface ErrorBoundaryState {
  hasError: boolean
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crash:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center text-foreground">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-muted-foreground">
            The app ran into an unexpected error. Reload to continue.
          </p>
          <button
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-emerald-600 px-6 text-lg font-semibold text-white"
            onClick={() => window.location.reload()}
            type="button"
          >
            <RefreshCw className="size-5" />
            Reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function App() {
  return (
    <AppErrorBoundary>
      <ToastProvider>
        <Suspense fallback={<ScreenLoader />}>
          <Routes>
            <Route element={<AppShell />} path="/">
              <Route element={<HomeScreen />} index />
              <Route element={<StockScreen />} path="stock" />
              <Route
                element={<SplitStockScreen />}
                path="stock/split/:entryId"
              />
              <Route element={<OrdersScreen />} path="orders" />
              <Route element={<PricesScreen />} path="prices" />
              <Route element={<SaleScreen />} path="sale" />
              <Route element={<CatalogScreen />} path="catalog" />
              <Route element={<MoreScreen />} path="more" />
              <Route element={<InvoicesScreen />} path="invoices" />
              <Route element={<InvoiceDetailScreen />} path="invoices/:id" />
              <Route element={<SettingsScreen />} path="settings" />
            </Route>
            <Route element={<Navigate replace to="/" />} path="/home" />
            <Route element={<NotFoundScreen />} path="*" />
          </Routes>
        </Suspense>
      </ToastProvider>
    </AppErrorBoundary>
  )
}

export default App
