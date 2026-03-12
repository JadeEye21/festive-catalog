import {
  appendRows,
  createSheet,
  getProtectedRanges,
  getSheets,
  protectHeaderRows,
  readSheet,
} from '@/services/sheetsClient'

const DATA_TABS: Array<{ name: string; headers: string[] }> = [
  {
    name: 'Items',
    headers: [
      'id',
      'name',
      'aliases',
      'category',
      'unit',
      'createdAt',
      'updatedAt',
      '_deleted',
      'deletedAt',
    ],
  },
  {
    name: 'StockEntries',
    headers: [
      'id',
      'itemId',
      'buyingRate',
      'quantity',
      'packLabel',
      'purchasePaymentMethod',
      'supplierName',
      'dateAdded',
      'notes',
      '_deleted',
      'deletedAt',
    ],
  },
  {
    name: 'SellingPrices',
    headers: [
      'id',
      'itemId',
      'packLabel',
      'sellingPrice',
      'effectiveFrom',
      '_deleted',
      'deletedAt',
    ],
  },
  {
    name: 'Invoices',
    headers: [
      'id',
      'invoiceNumber',
      'customerName',
      'customerPhone',
      'specialRequest',
      'date',
      'paymentMethod',
      'deliveryCharge',
      'totalAmount',
      'createdAt',
      '_deleted',
      'deletedAt',
    ],
  },
  {
    name: 'InvoiceLines',
    headers: [
      'id',
      'invoiceId',
      'itemId',
      'weightLabel',
      'quantity',
      'unitPrice',
      'isPriceModified',
      'subtotal',
      'unitBuyingCostAtSale',
      'totalCostAtSale',
      'costMethod',
      '_deleted',
      'deletedAt',
    ],
  },
]

const SUMMARY_ROWS: string[][] = [
  ['Metric', 'Value'],
  ['Total catalog items', '=COUNTA(Items!A:A)-1'],
  [
    'Active items (not deleted)',
    '=COUNTA(Items!A:A)-1-COUNTIF(Items!H:H,"true")',
  ],
  ['Total stock entries', '=COUNTA(StockEntries!A:A)-1'],
  [
    'Stock investment',
    '=SUMPRODUCT(IFERROR(VALUE(StockEntries!C2:C),0)*IFERROR(VALUE(StockEntries!D2:D),0))',
  ],
  ['Total invoices', '=COUNTA(Invoices!A:A)-1'],
  ['Total revenue', '=SUMPRODUCT(IFERROR(VALUE(Invoices!I2:I),0))'],
  ['Total delivery charges', '=SUMPRODUCT(IFERROR(VALUE(Invoices!H2:H),0))'],
  ['Total cost (COGS)', '=SUMPRODUCT(IFERROR(VALUE(InvoiceLines!J2:J),0))'],
  [
    'Gross profit',
    '=SUMPRODUCT(IFERROR(VALUE(Invoices!I2:I),0))-SUMPRODUCT(IFERROR(VALUE(InvoiceLines!J2:J),0))',
  ],
  [
    'UPI revenue',
    '=SUMPRODUCT((Invoices!G2:G="UPI")*IFERROR(VALUE(Invoices!I2:I),0))',
  ],
  [
    'Cash revenue',
    '=SUMPRODUCT((Invoices!G2:G="CASH")*IFERROR(VALUE(Invoices!I2:I),0))',
  ],
  ['Selling prices set', '=COUNTA(SellingPrices!A:A)-1'],
  ['Invoice lines total', '=COUNTA(InvoiceLines!A:A)-1'],
]

export async function ensureSpreadsheetSetup(): Promise<{
  tabsCreated: string[]
  summaryCreated: boolean
  headersProtected: number
}> {
  const existingNames = new Set((await getSheets()).map((s) => s.title))
  const tabsCreated: string[] = []

  for (const tab of DATA_TABS) {
    if (existingNames.has(tab.name)) {
      const rows = await readSheet(tab.name)
      if (rows.length === 0) {
        await appendRows(tab.name, [tab.headers])
      }
      continue
    }

    await createSheet(tab.name)
    await appendRows(tab.name, [tab.headers])
    tabsCreated.push(tab.name)
  }

  let summaryCreated = false

  if (!existingNames.has('Summary')) {
    await createSheet('Summary')
    await appendRows('Summary', SUMMARY_ROWS, 'USER_ENTERED')
    summaryCreated = true
  }

  const allSheets = await getSheets()
  const dataTabNames = new Set(DATA_TABS.map((t) => t.name))
  const sheetsToProtect: Array<{ sheetId: number; title: string }> = []

  for (const sheet of allSheets) {
    if (!dataTabNames.has(sheet.title)) continue
    const existing = await getProtectedRanges(sheet.sheetId)
    const hasHeaderProtection = existing.some(
      (pr) => pr.startRowIndex === 0 && pr.endRowIndex === 1,
    )
    if (!hasHeaderProtection) {
      sheetsToProtect.push(sheet)
    }
  }

  if (sheetsToProtect.length > 0) {
    await protectHeaderRows(sheetsToProtect)
    console.log(
      `[sheetsSetup] Protected headers on: ${sheetsToProtect.map((s) => s.title).join(', ')}`,
    )
  }

  if (tabsCreated.length > 0 || summaryCreated) {
    console.log(
      `[sheetsSetup] Created tabs: ${[...tabsCreated, summaryCreated ? 'Summary' : ''].filter(Boolean).join(', ')}`,
    )
  }

  return {
    tabsCreated,
    summaryCreated,
    headersProtected: sheetsToProtect.length,
  }
}
