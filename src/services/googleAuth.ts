const CREDENTIALS_KEY = 'google-service-account-credentials'
const SPREADSHEET_ID_KEY = 'google-spreadsheet-id'
const DRIVE_FOLDER_ID_KEY = 'google-drive-folder-id'

export interface ServiceAccountCredentials {
  type: string
  project_id: string
  private_key_id: string
  private_key: string
  client_email: string
  client_id: string
  auth_uri: string
  token_uri: string
  auth_provider_x509_cert_url: string
  client_x509_cert_url: string
  universe_domain?: string
}

export function saveCredentials(credentials: ServiceAccountCredentials): void {
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials))
}

export function loadCredentials(): ServiceAccountCredentials | null {
  const raw = localStorage.getItem(CREDENTIALS_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as ServiceAccountCredentials
    if (!parsed.client_email || !parsed.private_key || !parsed.project_id) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function clearCredentials(): void {
  localStorage.removeItem(CREDENTIALS_KEY)
}

export function hasCredentials(): boolean {
  return loadCredentials() !== null
}

export function saveSpreadsheetId(id: string): void {
  localStorage.setItem(SPREADSHEET_ID_KEY, id.trim())
}

export function loadSpreadsheetId(): string | null {
  return localStorage.getItem(SPREADSHEET_ID_KEY) || null
}

export function clearSpreadsheetId(): void {
  localStorage.removeItem(SPREADSHEET_ID_KEY)
}

export function saveDriveFolderId(id: string): void {
  localStorage.setItem(DRIVE_FOLDER_ID_KEY, id.trim())
}

export function loadDriveFolderId(): string | null {
  return localStorage.getItem(DRIVE_FOLDER_ID_KEY) || null
}

export function clearDriveFolderId(): void {
  localStorage.removeItem(DRIVE_FOLDER_ID_KEY)
}

export function getSyncConfig(): {
  credentials: ServiceAccountCredentials | null
  spreadsheetId: string | null
  driveFolderId: string | null
  isConfigured: boolean
} {
  const credentials = loadCredentials()
  const spreadsheetId = loadSpreadsheetId()
  const driveFolderId = loadDriveFolderId()
  return {
    credentials,
    spreadsheetId,
    driveFolderId,
    isConfigured: credentials !== null && !!spreadsheetId,
  }
}
