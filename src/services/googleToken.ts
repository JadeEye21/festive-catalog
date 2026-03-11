import { importPKCS8, SignJWT } from 'jose'

import {
  getSyncConfig,
  type ServiceAccountCredentials,
} from '@/services/googleAuth'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
].join(' ')
const TOKEN_LIFETIME_SEC = 3600

let cachedToken: { token: string; expiresAt: number } | null = null

export async function getAccessToken(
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

export function invalidateTokenCache(): void {
  cachedToken = null
}

export function ensureCredentials() {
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
