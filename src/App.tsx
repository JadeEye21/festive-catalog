import { Navigate, Route, Routes } from 'react-router-dom'

import { AppShell } from '@/components/layout/AppShell'
import { ToastProvider } from '@/components/shared/ToastNotification'
import { CatalogScreen } from '@/screens/CatalogScreen'
import { HomeScreen } from '@/screens/HomeScreen'
import { InvoiceDetailScreen } from '@/screens/InvoiceDetailScreen'
import { InvoicesScreen } from '@/screens/InvoicesScreen'
import { NotFoundScreen } from '@/screens/NotFoundScreen'
import { PricesScreen } from '@/screens/PricesScreen'
import { SaleScreen } from '@/screens/SaleScreen'
import { SettingsScreen } from '@/screens/SettingsScreen'
import { SplitStockScreen } from '@/screens/SplitStockScreen'
import { StockScreen } from '@/screens/StockScreen'

function App() {
  return (
    <ToastProvider>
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
    </ToastProvider>
  )
}

export default App
