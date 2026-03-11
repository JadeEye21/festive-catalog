import { importPKCS8, SignJWT } from 'jose'

import {
  getSyncConfig,
  type ServiceAccountCredentials,
} from '@/services/googleAuth'

const SHEETS_BASE = 'https://sheets.googleapis.com/v4/spreadsheets'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets'
const TOKEN_LIFETIME_SEC = 3600

let cachedToken: { token: string; expiresAt: number } | null = null

async function getAccessToken(
  credentials: ServiceAccountCredentials,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000)

  if (cachedToken && cachedToken.expiresAt > now + 60) {
    return cachedToken.token
  }

  const privateKey = await importPKCS8(credentials.private_key, 'RS256')

  const jwt = await new SignJWT({
    iss: credentials.client_email,
    scope: SCOPES,
    aud: TOKEN_URL,
  })
    .setProtectedHeader({ alg: 'RS256', kid: credentials.private_key_id })
    .setIssuedAt(now)
    .setExpirationTime(now + TOKEN_LIFETIME_SEC)
    .sign(privateKey)

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    throw new Error(`Token exchange failed (${response.status}): ${errorBody}`)
  }

  const data = (await response.json()) as {
    access_token: string
    expires_in: number
  }

  cachedToken = {
    token: data.access_token,
    expiresAt: now + data.expires_in,
  }

  return cachedToken.token
}

function ensureConfig() {
  const config = getSyncConfig()
  if (!config.credentials) {
    throw new Error('Google service account credentials not configured.')
  }
  if (!config.spreadsheetId) {
    throw new Error('Google Spreadsheet ID not configured.')
  }
  return {
    credentials: config.credentials,
    spreadsheetId: config.spreadsheetId,
  }
}

async function authFetch(
  url: string,
  options: RequestInit = {},
  retries = 3,
): Promise<Response> {
  const { credentials } = ensureConfig()
  const token = await getAccessToken(credentials)

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })

  if (response.status === 429 && retries > 0) {
    const retryAfter = Number(response.headers.get('Retry-After') || '2')
    const delay = Math.max(retryAfter, 2) * 1000
    await sleep(delay * (4 - retries))
    return authFetch(url, options, retries - 1)
  }

  return response
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function readSheet(sheetName: string): Promise<string[][]> {
  const { spreadsheetId } = ensureConfig()
  const url = `${SHEETS_BASE}/${spreadsheetId}/values/${encodeURIComponent(sheetName)}`

  const response = await authFetch(url)

  if (response.status === 404) {
    return []
  }

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`readSheet failed (${response.status}): ${body}`)
  }

  const data = (await response.json()) as { values?: string[][] }
  return data.values ?? []
}

export async function appendRows(
  sheetName: string,
  rows: string[][],
): Promise<number> {
  if (rows.length === 0) return 0

  const { spreadsheetId } = ensureConfig()
  const range = encodeURIComponent(sheetName)
  const url = `${SHEETS_BASE}/${spreadsheetId}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`

  const response = await authFetch(url, {
    method: 'POST',
    body: JSON.stringify({ values: rows }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`appendRows failed (${response.status}): ${body}`)
  }

  return rows.length
}

export async function writeRows(
  sheetName: string,
  startRow: number,
  rows: string[][],
): Promise<number> {
  if (rows.length === 0) return 0

  const { spreadsheetId } = ensureConfig()
  const endRow = startRow + rows.length - 1
  const range = encodeURIComponent(`${sheetName}!A${startRow}:ZZ${endRow}`)
  const url = `${SHEETS_BASE}/${spreadsheetId}/values/${range}?valueInputOption=RAW`

  const response = await authFetch(url, {
    method: 'PUT',
    body: JSON.stringify({ values: rows }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`writeRows failed (${response.status}): ${body}`)
  }

  return rows.length
}

export async function clearRange(
  sheetName: string,
  startRow: number,
  endRow: number,
): Promise<void> {
  const { spreadsheetId } = ensureConfig()
  const range = encodeURIComponent(`${sheetName}!A${startRow}:ZZ${endRow}`)
  const url = `${SHEETS_BASE}/${spreadsheetId}/values/${range}:clear`

  const response = await authFetch(url, { method: 'POST' })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`clearRange failed (${response.status}): ${body}`)
  }
}

export async function getSheetNames(): Promise<string[]> {
  const { spreadsheetId } = ensureConfig()
  const url = `${SHEETS_BASE}/${spreadsheetId}?fields=sheets.properties.title`

  const response = await authFetch(url)

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`getSheetNames failed (${response.status}): ${body}`)
  }

  const data = (await response.json()) as {
    sheets?: Array<{ properties?: { title?: string } }>
  }

  return (data.sheets ?? [])
    .map((s) => s.properties?.title ?? '')
    .filter(Boolean)
}

export async function createSheet(sheetName: string): Promise<void> {
  const { spreadsheetId } = ensureConfig()
  const url = `${SHEETS_BASE}/${spreadsheetId}:batchUpdate`

  const response = await authFetch(url, {
    method: 'POST',
    body: JSON.stringify({
      requests: [
        {
          addSheet: {
            properties: { title: sheetName },
          },
        },
      ],
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    if (body.includes('already exists')) return
    throw new Error(`createSheet failed (${response.status}): ${body}`)
  }
}

export function invalidateTokenCache(): void {
  cachedToken = null
}
