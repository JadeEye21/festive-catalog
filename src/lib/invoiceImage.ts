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

export async function shareInvoiceImage(
  blob: Blob,
  invoiceNumber: string,
): Promise<'shared' | 'downloaded'> {
  const fileName = `${invoiceNumber}.jpg`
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
