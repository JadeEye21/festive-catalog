import { Capacitor } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { toJpeg } from 'html-to-image'

export async function generateInvoiceImage(
  element: HTMLElement,
): Promise<Blob> {
  const dataUrl = await toJpeg(element, {
    quality: 0.85,
    backgroundColor: '#ffffff',
    pixelRatio: 1.5,
  })

  const response = await fetch(dataUrl)
  return response.blob()
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      const result = reader.result as string
      const commaIndex = result.indexOf(',')
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result)
    }
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

async function tryNativeShare(
  blob: Blob,
  fileName: string,
  invoiceNumber: string,
): Promise<'shared' | null> {
  try {
    const base64Data = await blobToBase64(blob)

    await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Cache,
    })

    const uriResult = await Filesystem.getUri({
      path: fileName,
      directory: Directory.Cache,
    })

    const canShareResult = await Share.canShare()
    if (!canShareResult.value) return null

    await Share.share({
      title: invoiceNumber,
      url: uriResult.uri,
      dialogTitle: 'Share Invoice',
    })
    return 'shared'
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : String(error ?? 'unknown')
    if (msg.includes('cancel') || msg.includes('dismiss')) return 'shared'
    console.warn('Native share failed, falling back to web:', msg)
    return null
  }
}

export async function shareInvoiceImage(
  blob: Blob,
  invoiceNumber: string,
): Promise<'shared' | 'downloaded'> {
  const fileName = `${invoiceNumber}.jpg`

  if (Capacitor.isNativePlatform()) {
    const result = await tryNativeShare(blob, fileName, invoiceNumber)
    if (result) return result
  }

  const file = new File([blob], fileName, { type: 'image/jpeg' })
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: invoiceNumber,
    })
    return 'shared'
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  return 'downloaded'
}
