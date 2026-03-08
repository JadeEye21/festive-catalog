import type { ISODateString } from '@/types/models'

function extractSequenceForYear(
  invoiceNumber: string,
  year: string,
): number | null {
  const match = invoiceNumber.match(new RegExp(`^INV-${year}-(\\d+)$`))

  if (!match) {
    return null
  }

  return Number(match[1])
}

export function generateNextInvoiceNumber(
  existingInvoiceNumbers: string[],
  date: ISODateString = new Date().toISOString(),
): string {
  const year = new Date(date).getFullYear().toString()
  const sequenceNumbers = existingInvoiceNumbers
    .map((invoiceNumber) => extractSequenceForYear(invoiceNumber, year))
    .filter((sequence): sequence is number => sequence !== null)

  const maxSequence =
    sequenceNumbers.length > 0 ? Math.max(...sequenceNumbers) : 0
  const nextSequence = String(maxSequence + 1).padStart(3, '0')

  return `INV-${year}-${nextSequence}`
}
