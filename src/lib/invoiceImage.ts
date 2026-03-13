import { Capacitor } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

import type { Invoice, InvoiceLine } from '@/types/models'

interface BillLine extends InvoiceLine {
  itemName: string
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const W = 480
const PAD = 14
const INNER = W - PAD * 2
const FONT = 'system-ui, -apple-system, sans-serif'

function drawInvoiceToCanvas(
  invoice: Invoice,
  lines: BillLine[],
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = W

  // Pre-calculate height
  const rowH = 22
  const headerH = 30
  const estimatedH =
    PAD + 3 + 36 + 80 + 60 + headerH + lines.length * rowH + 30 + 30 + 50 + 50
  canvas.height = Math.max(estimatedH, 400)

  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const x0 = PAD
  const x1 = W - PAD
  let y = PAD

  // Outer border
  ctx.strokeStyle = '#111'
  ctx.lineWidth = 3

  // --- Top bar ---
  ctx.font = `800 12px ${FONT}`
  ctx.fillStyle = '#111'
  ctx.textAlign = 'left'
  y += 3 // border offset
  const barY = y
  y += 8
  ctx.fillText('BILL / CASH MEMO', x0 + 12, y + 10)
  ctx.textAlign = 'right'
  ctx.font = `600 11px ${FONT}`
  ctx.fillText('Mob.: 9757482326', x1 - 12, y + 10)
  y += 24
  ctx.strokeStyle = '#111'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()

  // --- Shop name ---
  y += 10
  ctx.textAlign = 'center'
  const cx = W / 2
  ctx.font = `900 26px ${FONT}`
  ctx.fillStyle = '#111'
  ctx.fillText('RUCHKAR GRUH UDYOG', cx, y + 20)
  y += 28
  ctx.font = `700 11px ${FONT}`
  ctx.fillText('Ujwala Dhagale', cx, y + 8)
  y += 14
  ctx.font = `400 10px ${FONT}`
  ctx.fillStyle = '#333'
  ctx.fillText(
    'A/401, Shivneri, Rajendra Nagar, Borivali (E), Mumbai - 400066',
    cx,
    y + 8,
  )
  y += 16
  ctx.strokeStyle = '#111'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()

  // --- Bill info ---
  y += 8
  ctx.textAlign = 'left'
  ctx.font = `700 12px ${FONT}`
  ctx.fillStyle = '#111'
  ctx.fillText(`Bill No.: ${invoice.invoiceNumber}`, x0 + 12, y + 10)
  ctx.textAlign = 'right'
  ctx.fillText(`Date: ${formatDate(invoice.date)}`, x1 - 12, y + 10)
  y += 18
  ctx.textAlign = 'left'
  ctx.fillText(
    `To: ${invoice.customerName}${invoice.customerPhone ? ` (${invoice.customerPhone})` : ''}`,
    x0 + 12,
    y + 10,
  )
  y += 16

  if (invoice.specialRequest) {
    ctx.font = `italic 400 10px ${FONT}`
    ctx.fillStyle = '#555'
    ctx.fillText(`Note: ${invoice.specialRequest}`, x0 + 12, y + 8)
    y += 14
  }

  y += 4
  ctx.strokeStyle = '#222'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()

  // --- Table ---
  const cols = {
    sno: x0 + 12,
    item: x0 + 50,
    qty: x1 - 155,
    rate: x1 - 100,
    amount: x1 - 12,
  }

  // Header
  y += 2
  ctx.font = `800 11px ${FONT}`
  ctx.fillStyle = '#111'
  ctx.textAlign = 'center'
  ctx.fillText('S.No.', cols.sno + 12, y + 14)
  ctx.textAlign = 'left'
  ctx.fillText('Particulars', cols.item, y + 14)
  ctx.textAlign = 'center'
  ctx.fillText('Qty', cols.qty, y + 14)
  ctx.textAlign = 'right'
  ctx.fillText('Rate', cols.rate, y + 14)
  ctx.fillText('Amount (Rs.)', cols.amount, y + 14)
  y += headerH - 8

  ctx.beginPath()
  ctx.moveTo(x0 + 11, y)
  ctx.lineTo(x1 - 11, y)
  ctx.stroke()

  // Rows
  ctx.font = `400 11px ${FONT}`
  const deliveryCharge = invoice.deliveryCharge ?? 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const weight = line.weightLabel ? ` (${line.weightLabel})` : ''
    y += 2

    ctx.fillStyle = '#555'
    ctx.textAlign = 'center'
    ctx.fillText(`${i + 1}`, cols.sno + 12, y + 14)

    ctx.fillStyle = '#111'
    ctx.textAlign = 'left'
    const itemText = `${line.itemName}${weight}`
    const maxItemW = cols.qty - cols.item - 10
    let displayText = itemText
    while (
      ctx.measureText(displayText).width > maxItemW &&
      displayText.length > 3
    ) {
      displayText = displayText.slice(0, -1)
    }
    if (displayText !== itemText) displayText += '…'
    ctx.fillText(displayText, cols.item, y + 14)

    ctx.textAlign = 'center'
    ctx.fillText(`${line.quantity}`, cols.qty, y + 14)

    ctx.fillStyle = '#444'
    ctx.textAlign = 'right'
    ctx.fillText(formatCurrency(line.unitPrice), cols.rate, y + 14)

    ctx.font = `600 11px ${FONT}`
    ctx.fillStyle = '#111'
    ctx.fillText(formatCurrency(line.subtotal), cols.amount, y + 14)
    ctx.font = `400 11px ${FONT}`

    y += rowH - 2

    ctx.beginPath()
    ctx.moveTo(x0 + 11, y)
    ctx.lineTo(x1 - 11, y)
    ctx.stroke()
  }

  // Delivery charge row
  if (deliveryCharge > 0) {
    y += 2
    ctx.font = `700 11px ${FONT}`
    ctx.fillStyle = '#111'
    ctx.textAlign = 'right'
    ctx.fillText('Delivery Charges', cols.rate, y + 14)
    ctx.fillText(formatCurrency(deliveryCharge), cols.amount, y + 14)
    y += rowH - 2
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(x0 + 11, y)
    ctx.lineTo(x1 - 11, y)
    ctx.stroke()
  }

  // Total row
  y += 2
  ctx.font = `900 13px ${FONT}`
  ctx.fillStyle = '#111'
  ctx.textAlign = 'right'
  ctx.fillText('TOTAL', cols.rate, y + 14)
  ctx.fillText(formatCurrency(invoice.totalAmount), cols.amount, y + 14)
  y += rowH

  // Total amount line
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()
  y += 6
  ctx.font = `800 12px ${FONT}`
  ctx.textAlign = 'left'
  ctx.fillText(
    `TOTAL AMOUNT: ${formatCurrency(invoice.totalAmount)}`,
    x0 + 12,
    y + 10,
  )
  y += 22

  // Footer
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.lineTo(x1, y)
  ctx.stroke()
  y += 10
  ctx.font = `400 11px ${FONT}`
  ctx.fillStyle = '#444'
  ctx.textAlign = 'left'
  ctx.fillText('Payment: ', x0 + 12, y + 8)
  const payLabelW = ctx.measureText('Payment: ').width
  ctx.font = `700 11px ${FONT}`
  ctx.fillText(invoice.paymentMethod, x0 + 12 + payLabelW, y + 8)

  ctx.textAlign = 'right'
  ctx.font = `700 11px ${FONT}`
  ctx.fillStyle = '#111'
  ctx.fillText('For Ruchkar Gruh Udyog', x1 - 12, y + 8)
  y += 14
  ctx.font = `italic 400 10px ${FONT}`
  ctx.fillStyle = '#555'
  ctx.fillText('Authorised Signatory', x1 - 12, y + 8)
  y += 20

  // Outer border
  ctx.strokeStyle = '#111'
  ctx.lineWidth = 3
  ctx.strokeRect(x0, barY, INNER, y - barY)

  // Trim canvas to actual height
  const finalH = y + PAD
  const trimmed = document.createElement('canvas')
  trimmed.width = W
  trimmed.height = finalH
  const tCtx = trimmed.getContext('2d')!
  tCtx.drawImage(canvas, 0, 0)
  return trimmed
}

export async function generateInvoiceImage(
  invoice: Invoice,
  lines: BillLine[],
): Promise<Blob> {
  const canvas = drawInvoiceToCanvas(invoice, lines)
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('Canvas toBlob failed')),
      'image/jpeg',
      0.9,
    )
  })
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

async function tryWebShare(blob: Blob, fileName: string): Promise<boolean> {
  try {
    const file = new File([blob], fileName, { type: 'image/jpeg' })
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: fileName })
      return true
    }
  } catch {
    /* web share unavailable or cancelled */
  }
  return false
}

async function tryNativeShare(
  blob: Blob,
  fileName: string,
  invoiceNumber: string,
): Promise<boolean> {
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

    await Share.share({
      title: invoiceNumber,
      url: uriResult.uri,
      dialogTitle: 'Share Invoice',
    })
    return true
  } catch (error: unknown) {
    const msg =
      error instanceof Error ? error.message : String(error ?? 'unknown')
    if (msg.includes('cancel') || msg.includes('dismiss')) return true
    console.warn('Native share failed:', msg)
    return false
  }
}

export async function shareInvoiceImage(
  blob: Blob,
  invoiceNumber: string,
): Promise<'shared' | 'downloaded'> {
  const fileName = `${invoiceNumber}.jpg`

  if (await tryWebShare(blob, fileName)) return 'shared'

  if (Capacitor.isNativePlatform()) {
    if (await tryNativeShare(blob, fileName, invoiceNumber)) return 'shared'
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
