import { ensureCredentials, getAccessToken } from '@/services/googleToken'

const DRIVE_API = 'https://www.googleapis.com/drive/v3'
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3'
const FOLDER_NAME = 'Ruchkar Udyog Photos'

let cachedFolderId: string | null = null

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

async function ensureFolder(): Promise<string> {
  if (cachedFolderId) return cachedFolderId

  const query = encodeURIComponent(
    `name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
  )
  const searchUrl = `${DRIVE_API}/files?q=${query}&fields=files(id,name)&spaces=drive`
  const searchResponse = await authFetch(searchUrl)

  if (!searchResponse.ok) {
    const body = await searchResponse.text()
    throw new Error(
      `Drive folder search failed (${searchResponse.status}): ${body}`,
    )
  }

  const searchData = (await searchResponse.json()) as {
    files?: Array<{ id: string }>
  }

  if (searchData.files && searchData.files.length > 0) {
    cachedFolderId = searchData.files[0].id
    return cachedFolderId
  }

  const createResponse = await authFetch(`${DRIVE_API}/files`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  })

  if (!createResponse.ok) {
    const body = await createResponse.text()
    throw new Error(
      `Drive folder creation failed (${createResponse.status}): ${body}`,
    )
  }

  const created = (await createResponse.json()) as { id: string }
  cachedFolderId = created.id
  return cachedFolderId
}

function base64ToBlob(dataUrl: string): { blob: Blob; mimeType: string } {
  const match = dataUrl.match(/^data:(image\/\w+);base64,(.+)$/)
  if (!match) {
    throw new Error('Invalid base64 data URL format.')
  }

  const mimeType = match[1]
  const raw = atob(match[2])
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) {
    bytes[i] = raw.charCodeAt(i)
  }
  return { blob: new Blob([bytes], { type: mimeType }), mimeType }
}

function extensionFromMime(mimeType: string): string {
  if (mimeType.includes('png')) return '.png'
  if (mimeType.includes('webp')) return '.webp'
  if (mimeType.includes('gif')) return '.gif'
  return '.jpg'
}

export async function uploadPhoto(
  itemId: string,
  photoDataUrl: string,
): Promise<string> {
  const folderId = await ensureFolder()
  const { mimeType } = base64ToBlob(photoDataUrl)
  const fileName = `${itemId}${extensionFromMime(mimeType)}`

  const metadata = JSON.stringify({
    name: fileName,
    parents: [folderId],
  })

  const boundary = '-----FormBoundary' + Date.now()
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${metadata}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${mimeType}\r\n` +
    `Content-Transfer-Encoding: base64\r\n\r\n` +
    `${photoDataUrl.split(',')[1]}\r\n` +
    `--${boundary}--`

  const uploadUrl = `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id`
  const response = await authFetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body,
  })

  if (!response.ok) {
    const errorBody = await response.text()
    throw new Error(`Photo upload failed (${response.status}): ${errorBody}`)
  }

  const uploaded = (await response.json()) as { id: string }
  const fileId = uploaded.id

  await setFilePublic(fileId)

  return `https://drive.google.com/uc?id=${fileId}`
}

async function setFilePublic(fileId: string): Promise<void> {
  const url = `${DRIVE_API}/files/${fileId}/permissions`
  const response = await authFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      role: 'reader',
      type: 'anyone',
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(
      `Setting file permission failed (${response.status}): ${body}`,
    )
  }
}

export async function downloadPhoto(driveUrl: string): Promise<string | null> {
  const fileId = extractFileId(driveUrl)
  if (!fileId) return null

  const url = `${DRIVE_API}/files/${fileId}?alt=media`
  const response = await authFetch(url)

  if (!response.ok) return null

  const blob = await response.blob()
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result as string)
    reader.readAsDataURL(blob)
  })
}

function extractFileId(url: string): string | null {
  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  if (idMatch) return idMatch[1]

  const pathMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/)
  if (pathMatch) return pathMatch[1]

  return null
}

export function invalidateFolderCache(): void {
  cachedFolderId = null
}
