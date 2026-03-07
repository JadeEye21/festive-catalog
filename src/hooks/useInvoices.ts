import { useLiveQuery } from 'dexie-react-hooks'

import { db } from '@/db/database'
import { generateNextInvoiceNumber } from '@/lib/invoice'
import type {
  Invoice,
  InvoiceInput,
  InvoiceLine,
  InvoiceLineInput,
} from '@/types/models'

export interface CreateInvoiceInput {
  invoice: InvoiceInput
  lines: InvoiceLineInput[]
}

export interface CreatedInvoice {
  invoice: Invoice
  lines: InvoiceLine[]
}

function normalizeInvoiceLines(lines: InvoiceLineInput[]): InvoiceLineInput[] {
  return lines.map((line) => ({
    ...line,
    quantity: Number(line.quantity),
    unitPrice: Number(line.unitPrice),
  }))
}

function validateInvoiceInput(input: CreateInvoiceInput): void {
  if (input.invoice.customerName.trim().length === 0) {
    throw new Error('Customer name is required')
  }

  if (input.lines.length === 0) {
    throw new Error('At least one invoice line is required')
  }

  for (const line of input.lines) {
    if (line.quantity <= 0) {
      throw new Error('Invoice line quantity must be greater than 0')
    }

    if (line.unitPrice <= 0) {
      throw new Error('Invoice line unit price must be greater than 0')
    }
  }
}

async function ensureInvoiceItemsExist(
  lines: InvoiceLineInput[],
): Promise<void> {
  const itemIds = [...new Set(lines.map((line) => line.itemId))]
  const itemCount = await db.items.where('id').anyOf(itemIds).count()

  if (itemCount !== itemIds.length) {
    throw new Error('One or more invoice items do not exist in catalog')
  }
}

export function useInvoices() {
  const invoices = useLiveQuery(
    async () =>
      db.invoices
        .toArray()
        .then((rows) => rows.sort((a, b) => b.date.localeCompare(a.date))),
    [],
  )

  const invoiceLines = useLiveQuery(() => db.invoiceLines.toArray(), [])

  const getInvoiceById = async (
    invoiceId: string,
  ): Promise<{ invoice: Invoice; lines: InvoiceLine[] } | undefined> => {
    const invoice = await db.invoices.get(invoiceId)

    if (!invoice) {
      return undefined
    }

    const lines = await db.invoiceLines
      .where('invoiceId')
      .equals(invoiceId)
      .toArray()
    return { invoice, lines }
  }

  const createInvoice = async (
    input: CreateInvoiceInput,
  ): Promise<CreatedInvoice> => {
    const normalizedLines = normalizeInvoiceLines(input.lines)
    validateInvoiceInput({ ...input, lines: normalizedLines })
    await ensureInvoiceItemsExist(normalizedLines)

    return db.transaction(
      'rw',
      [db.invoices, db.invoiceLines, db.items],
      async (): Promise<CreatedInvoice> => {
        const date = input.invoice.date ?? new Date().toISOString()
        const existingNumbers = (await db.invoices.toArray()).map(
          (invoice) => invoice.invoiceNumber,
        )
        const invoiceNumber = generateNextInvoiceNumber(existingNumbers, date)
        const totalAmount = normalizedLines.reduce(
          (sum, line) => sum + line.quantity * line.unitPrice,
          0,
        )
        const invoiceId = crypto.randomUUID()
        const createdAt = new Date().toISOString()

        const invoice: Invoice = {
          id: invoiceId,
          invoiceNumber,
          customerName: input.invoice.customerName.trim(),
          customerPhone: input.invoice.customerPhone?.trim() || undefined,
          date,
          paymentMethod: input.invoice.paymentMethod,
          totalAmount,
          createdAt,
        }

        const lines: InvoiceLine[] = normalizedLines.map((line) => ({
          id: crypto.randomUUID(),
          invoiceId,
          itemId: line.itemId,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          subtotal: line.quantity * line.unitPrice,
        }))

        await db.invoices.add(invoice)
        await db.invoiceLines.bulkAdd(lines)

        // Stock deduction is represented implicitly through invoice lines.
        // Current stock is calculated as total added stock minus sold invoice quantities.
        return { invoice, lines }
      },
    )
  }

  return {
    invoices: invoices ?? [],
    invoiceLines: invoiceLines ?? [],
    isLoading: invoices === undefined || invoiceLines === undefined,
    createInvoice,
    getInvoiceById,
  }
}
