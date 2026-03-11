import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App.tsx'
import { db } from './db/database.ts'
import { pushSync } from './services/syncPush.ts'

declare global {
  interface Window {
    pushSync: typeof pushSync
    db: typeof db
  }
}

window.pushSync = pushSync
window.db = db

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
