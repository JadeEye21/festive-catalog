import './index.css'

import { App as CapApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App.tsx'
import { db } from './db/database.ts'
import { ensureSpreadsheetSetup } from './services/sheetsSetup.ts'
import { pullSync } from './services/syncPull.ts'
import { pushSync } from './services/syncPush.ts'

declare global {
  interface Window {
    pushSync: typeof pushSync
    pullSync: typeof pullSync
    ensureSpreadsheetSetup: typeof ensureSpreadsheetSetup
    db: typeof db
  }
}

window.pushSync = pushSync
window.pullSync = pullSync
window.ensureSpreadsheetSetup = ensureSpreadsheetSetup
window.db = db

if (Capacitor.isNativePlatform()) {
  CapApp.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back()
    } else {
      CapApp.exitApp()
    }
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
