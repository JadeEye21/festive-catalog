import { Capacitor } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { toJpeg } from 'html-to-image'

export async function generateInvoiceImage(
  element: HTMLElement,
): Promise<Blob> {
  const dataUrl = await toJpeg(element, {
    quality: 0.92,
    backgroundColor: '#ffffff',
    pixelRatio: 2,
  })

  const response = await fetch(dataUrl)
  return response.blob()
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      const result = reader.result as string
      resolve(result.split(',')[1])
    }
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

export async function shareInvoiceImage(
  blob: Blob,
  invoiceNumber: string,
): Promise<'shared' | 'downloaded'> {
  const fileName = `${invoiceNumber}.jpg`

  if (Capacitor.isNativePlatform()) {
    const base64Data = await blobToBase64(blob)

    const writeResult = await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Cache,
    })

    const canShareResult = await Share.canShare()
    if (canShareResult.value) {
      await Share.share({
        title: invoiceNumber,
        files: [writeResult.uri],
        dialogTitle: 'Share Invoice',
      })
      return 'shared'
    }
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
