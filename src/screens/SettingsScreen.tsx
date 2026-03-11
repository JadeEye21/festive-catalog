import { Check, CloudOff, Trash2, Upload } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'

import { PageHeader, useToast } from '@/components/shared'
import { Button } from '@/components/ui/button'
import {
  clearCredentials,
  clearDriveFolderId,
  clearSpreadsheetId,
  getSyncConfig,
  loadDriveFolderId,
  loadSpreadsheetId,
  saveCredentials,
  saveDriveFolderId,
  saveSpreadsheetId,
  type ServiceAccountCredentials,
} from '@/services/googleAuth'

export function SettingsScreen() {
  const { showToast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [config, setConfig] = useState(getSyncConfig)
  const [spreadsheetInput, setSpreadsheetInput] = useState(
    loadSpreadsheetId() ?? '',
  )
  const [driveFolderInput, setDriveFolderInput] = useState(
    loadDriveFolderId() ?? '',
  )

  const refreshConfig = useCallback(() => setConfig(getSyncConfig()), [])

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

  const handleSaveDriveFolderId = () => {
    const trimmed = driveFolderInput.trim()
    if (!trimmed) {
      showToast('Please enter a Drive folder ID or URL.', 'warning')
      return
    }

    const extracted = extractDriveFolderId(trimmed)
    saveDriveFolderId(extracted)
    setDriveFolderInput(extracted)
    refreshConfig()
    showToast('Drive folder ID saved.', 'success')
  }

  const handleClearAll = () => {
    clearCredentials()
    clearSpreadsheetId()
    clearDriveFolderId()
    setSpreadsheetInput('')
    setDriveFolderInput('')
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

      <section className="space-y-3 rounded-xl border bg-card p-3 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">
          Google Drive folder (for photos)
        </h2>
        <p className="text-sm text-muted-foreground">
          Create a folder in your Google Drive, share it with the service
          account email as Editor, and paste the folder URL or ID here.
        </p>

        <div className="flex gap-2">
          <input
            className="h-11 min-w-0 flex-1 rounded-lg border bg-background px-3 text-base"
            onChange={(event) => setDriveFolderInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                handleSaveDriveFolderId()
              }
            }}
            placeholder="Drive folder ID or full URL"
            type="text"
            value={driveFolderInput}
          />
          <Button onClick={handleSaveDriveFolderId} size="sm" type="button">
            Save
          </Button>
        </div>

        {config.driveFolderId ? (
          <p className="text-xs text-muted-foreground">
            Saved ID:{' '}
            <span className="font-mono text-foreground">
              {config.driveFolderId}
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
        <Button
          className="mt-3"
          onClick={handleClearAll}
          size="sm"
          type="button"
          variant="outline"
        >
          <Trash2 className="mr-1.5 size-4" />
          Clear all sync config
        </Button>
      </section>
    </section>
  )
}

function extractSpreadsheetId(input: string): string {
  const urlMatch = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/)
  return urlMatch ? urlMatch[1] : input.trim()
}

function extractDriveFolderId(input: string): string {
  const urlMatch = input.match(/\/folders\/([a-zA-Z0-9_-]+)/)
  return urlMatch ? urlMatch[1] : input.trim()
}
