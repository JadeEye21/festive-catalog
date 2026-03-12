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

export interface SheetInfo {
  title: string
  sheetId: number
}

export async function getSheets(): Promise<SheetInfo[]> {
  const { spreadsheetId } = ensureCredentials()
  const url = `${SHEETS_BASE}/${spreadsheetId}?fields=sheets.properties(title,sheetId)`

  const response = await authFetch(url)

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`getSheets failed (${response.status}): ${body}`)
  }

  const data = (await response.json()) as {
    sheets?: Array<{ properties?: { title?: string; sheetId?: number } }>
  }

  return (data.sheets ?? [])
    .filter((s) => s.properties?.title)
    .map((s) => ({
      title: s.properties!.title!,
      sheetId: s.properties!.sheetId ?? 0,
    }))
}

export async function getSheetNames(): Promise<string[]> {
  const sheets = await getSheets()
  return sheets.map((s) => s.title)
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

export async function protectHeaderRows(
  sheetIds: Array<{ sheetId: number; title: string }>,
): Promise<void> {
  if (sheetIds.length === 0) return

  const { credentials, spreadsheetId } = ensureCredentials()
  const url = `${SHEETS_BASE}/${spreadsheetId}:batchUpdate`

  const requests = sheetIds.map(({ sheetId, title }) => ({
    addProtectedRange: {
      protectedRange: {
        range: {
          sheetId,
          startRowIndex: 0,
          endRowIndex: 1,
        },
        description: `Protected header row for ${title}`,
        warningOnly: false,
        editors: {
          users: [credentials.client_email],
        },
      },
    },
  }))

  const response = await authFetch(url, {
    method: 'POST',
    body: JSON.stringify({ requests }),
  })

  if (!response.ok) {
    const body = await response.text()
    if (body.includes('already exists')) return
    throw new Error(`protectHeaderRows failed (${response.status}): ${body}`)
  }
}

export async function getProtectedRanges(
  sheetId: number,
): Promise<Array<{ startRowIndex: number; endRowIndex: number }>> {
  const { spreadsheetId } = ensureCredentials()
  const url = `${SHEETS_BASE}/${spreadsheetId}?fields=sheets(properties.sheetId,protectedRanges)`

  const response = await authFetch(url)
  if (!response.ok) return []

  const data = (await response.json()) as {
    sheets?: Array<{
      properties?: { sheetId?: number }
      protectedRanges?: Array<{
        range?: { startRowIndex?: number; endRowIndex?: number }
      }>
    }>
  }

  const sheet = (data.sheets ?? []).find(
    (s) => s.properties?.sheetId === sheetId,
  )
  if (!sheet?.protectedRanges) return []

  return sheet.protectedRanges
    .filter((pr) => pr.range)
    .map((pr) => ({
      startRowIndex: pr.range!.startRowIndex ?? 0,
      endRowIndex: pr.range!.endRowIndex ?? 0,
    }))
}

export { invalidateTokenCache } from '@/services/googleToken'
