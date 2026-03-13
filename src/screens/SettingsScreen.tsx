import { Check, CloudOff, Lock, Trash2, Upload } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'

import { PageHeader, useToast } from '@/components/shared'
import { Button } from '@/components/ui/button'
import {
  clearCredentials,
  clearSpreadsheetId,
  getSyncConfig,
  loadSpreadsheetId,
  saveCredentials,
  saveSpreadsheetId,
  type ServiceAccountCredentials,
} from '@/services/googleAuth'
import { clearRange, getSheetNames, readSheet } from '@/services/sheetsClient'

const VALID_USERNAME = 'Harshal@21'
const VALID_PASSWORD = 'Harshal@21'

let settingsUnlocked = false

function useSettingsAuth() {
  const [unlocked, setUnlocked] = useState(settingsUnlocked)

  const unlock = () => {
    settingsUnlocked = true
    setUnlocked(true)
  }

  return { unlocked, unlock }
}

function SettingsAuthGate({ onUnlock }: { onUnlock: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
      setError('')
      onUnlock()
    } else {
      setError('Invalid username or password.')
    }
  }

  return (
    <section className="space-y-4 pb-4">
      <PageHeader
        title="Settings"
        subtitle="Authentication required to access settings."
      />

      <form
        className="mx-auto max-w-sm space-y-4 rounded-xl border bg-card p-4 shadow-sm"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col items-center gap-2">
          <div className="flex size-14 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950">
            <Lock className="size-7 text-emerald-700 dark:text-emerald-400" />
          </div>
          <p className="text-sm text-muted-foreground">
            Enter credentials to continue.
          </p>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-foreground">Username</span>
          <input
            autoComplete="username"
            className="h-12 w-full rounded-lg border bg-background px-3 text-base"
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            type="text"
            value={username}
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-foreground">Password</span>
          <input
            autoComplete="current-password"
            className="h-12 w-full rounded-lg border bg-background px-3 text-base"
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            type="password"
            value={password}
          />
        </label>

        {error && (
          <p className="text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <Button className="w-full" type="submit">
          Unlock Settings
        </Button>
      </form>
    </section>
  )
}

export function SettingsScreen() {
  const { unlocked, unlock } = useSettingsAuth()
  const { showToast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [config, setConfig] = useState(getSyncConfig)
  const [spreadsheetInput, setSpreadsheetInput] = useState(
    loadSpreadsheetId() ?? '',
  )
  const [isResettingSheets, setIsResettingSheets] = useState(false)

  const refreshConfig = useCallback(() => setConfig(getSyncConfig()), [])

  if (!unlocked) {
    return <SettingsAuthGate onUnlock={unlock} />
  }

  const handleFileImport = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as ServiceAccountCredentials

      if (!parsed.client_email || !parsed.private_key || !parsed.project_id) {
        showToast('Invalid credentials file. Missing required fields.', 'error')
        return
      }

      saveCredentials(parsed)
      refreshConfig()
      showToast('Credentials imported successfully.', 'success')
    } catch {
      showToast('Could not read file. Ensure it is valid JSON.', 'error')
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSaveSpreadsheetId = () => {
    const trimmed = spreadsheetInput.trim()
    if (!trimmed) {
      showToast('Please enter a Spreadsheet ID or URL.', 'warning')
      return
    }

    const extracted = extractSpreadsheetId(trimmed)
    saveSpreadsheetId(extracted)
    setSpreadsheetInput(extracted)
    refreshConfig()
    showToast('Spreadsheet ID saved.', 'success')
  }

  const handleResetSheets = async () => {
    setIsResettingSheets(true)
    try {
      const sheetNames = await getSheetNames()
      let cleared = 0
      for (const name of sheetNames) {
        const rows = await readSheet(name)
        if (rows.length > 1) {
          await clearRange(name, 2, rows.length)
          cleared++
        }
      }
      showToast(
        `Cleared data from ${cleared} sheet${cleared === 1 ? '' : 's'}. Re-sync to repopulate.`,
        'success',
      )
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Could not reset sheets.'
      showToast(msg, 'error')
    } finally {
      setIsResettingSheets(false)
    }
  }

  const handleClearAll = () => {
    clearCredentials()
    clearSpreadsheetId()
    setSpreadsheetInput('')
    refreshConfig()
    showToast('All sync config cleared.', 'success')
  }

  return (
    <section className="space-y-4 pb-4">
      <PageHeader
        title="Settings"
        subtitle="Google Sheets sync configuration."
      />

      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Sync status</h2>
        <div className="flex items-center gap-3 rounded-lg border bg-background p-3">
          {config.isConfigured ? (
            <>
              <Check className="size-5 text-emerald-500" />
              <div>
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Configured
                </p>
                <p className="text-xs text-muted-foreground">
                  {config.credentials?.client_email}
                </p>
              </div>
            </>
          ) : (
            <>
              <CloudOff className="size-5 text-amber-500" />
              <div>
                <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                  Not configured
                </p>
                <p className="text-xs text-muted-foreground">
                  Import credentials and set spreadsheet ID below.
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">
          Service account credentials
        </h2>
        <p className="text-sm text-muted-foreground">
          Import the JSON key file downloaded from Google Cloud Console.
        </p>

        <input
          accept=".json,application/json"
          className="hidden"
          onChange={(event) => void handleFileImport(event)}
          ref={fileInputRef}
          type="file"
        />

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => fileInputRef.current?.click()}
            size="sm"
            type="button"
            variant="outline"
          >
            <Upload className="mr-1.5 size-4" />
            {config.credentials ? 'Replace credentials' : 'Import JSON key'}
          </Button>
        </div>

        {config.credentials ? (
          <div className="rounded-lg border bg-background p-3 text-sm">
            <p className="text-muted-foreground">
              Project:{' '}
              <span className="font-medium text-foreground">
                {config.credentials.project_id}
              </span>
            </p>
            <p className="text-muted-foreground">
              Email:{' '}
              <span className="font-medium text-foreground">
                {config.credentials.client_email}
              </span>
            </p>
          </div>
        ) : null}
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">
          Google Spreadsheet
        </h2>
        <p className="text-sm text-muted-foreground">
          Paste the spreadsheet URL or ID. Share this spreadsheet with the
          service account email above.
        </p>

        <div className="flex gap-2">
          <input
            className="h-11 min-w-0 flex-1 rounded-lg border bg-background px-3 text-base"
            onChange={(event) => setSpreadsheetInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                handleSaveSpreadsheetId()
              }
            }}
            placeholder="Spreadsheet ID or full URL"
            type="text"
            value={spreadsheetInput}
          />
          <Button onClick={handleSaveSpreadsheetId} size="sm" type="button">
            Save
          </Button>
        </div>

        {config.spreadsheetId ? (
          <p className="text-xs text-muted-foreground">
            Saved ID:{' '}
            <span className="font-mono text-foreground">
              {config.spreadsheetId}
            </span>
          </p>
        ) : null}
      </section>

      <section className="rounded-xl border border-dashed border-red-400 bg-red-50 p-3 shadow-sm dark:bg-red-950/20">
        <h2 className="text-lg font-semibold text-red-700 dark:text-red-400">
          Danger zone
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Remove all sync configuration from this device.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            disabled={isResettingSheets || !config.isConfigured}
            onClick={() => void handleResetSheets()}
            size="sm"
            type="button"
            variant="outline"
          >
            <Trash2 className="mr-1.5 size-4" />
            {isResettingSheets ? 'Clearing...' : 'Reset Sheets data'}
          </Button>
          <Button
            onClick={handleClearAll}
            size="sm"
            type="button"
            variant="outline"
          >
            <Trash2 className="mr-1.5 size-4" />
            Clear all sync config
          </Button>
        </div>
      </section>
    </section>
  )
}

function extractSpreadsheetId(input: string): string {
  const urlMatch = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/)
  return urlMatch ? urlMatch[1] : input.trim()
}
