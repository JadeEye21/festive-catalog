import { ensureCredentials, getAccessToken } from '@/services/googleToken'

const SHEETS_BASE = 'https://sheets.googleapis.com/v4/spreadsheets'

async function authFetch(
  url: string,
  options: RequestInit = {},
  retries = 3,
): Promise<Response> {
  const { credentials } = ensureCredentials()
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
  const { spreadsheetId } = ensureCredentials()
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
  inputOption: 'RAW' | 'USER_ENTERED' = 'RAW',
): Promise<number> {
  if (rows.length === 0) return 0

  const { spreadsheetId } = ensureCredentials()
  const range = encodeURIComponent(sheetName)
  const url = `${SHEETS_BASE}/${spreadsheetId}/values/${range}:append?valueInputOption=${inputOption}&insertDataOption=INSERT_ROWS`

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

  const { spreadsheetId } = ensureCredentials()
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
  const { spreadsheetId } = ensureCredentials()
  const range = encodeURIComponent(`${sheetName}!A${startRow}:ZZ${endRow}`)
  const url = `${SHEETS_BASE}/${spreadsheetId}/values/${range}:clear`

  const response = await authFetch(url, { method: 'POST' })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`clearRange failed (${response.status}): ${body}`)
  }
}

export async function getSheetNames(): Promise<string[]> {
  const { spreadsheetId } = ensureCredentials()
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
  const { spreadsheetId } = ensureCredentials()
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

export { invalidateTokenCache } from '@/services/googleToken'
