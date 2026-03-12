import {
  appendRows,
  createSheet,
  getSheetNames,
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
    '=COUNTIF(Items!H:H,"<>true")-IF(Items!H1="_deleted",1,0)',
  ],
  ['Total stock entries', '=COUNTA(StockEntries!A:A)-1'],
  ['Stock investment', '=SUMPRODUCT((StockEntries!C2:C)*(StockEntries!D2:D))'],
  ['Total invoices', '=COUNTA(Invoices!A:A)-1'],
  ['Total revenue', '=SUM(Invoices!H2:H)'],
  ['Total cost (COGS)', '=SUM(InvoiceLines!J2:J)'],
  ['Gross profit', '=SUM(Invoices!H2:H)-SUM(InvoiceLines!J2:J)'],
  ['UPI revenue', '=SUMIF(Invoices!G:G,"UPI",Invoices!H:H)'],
  ['Cash revenue', '=SUMIF(Invoices!G:G,"CASH",Invoices!H:H)'],
  ['Selling prices set', '=COUNTA(SellingPrices!A:A)-1'],
  ['Invoice lines total', '=COUNTA(InvoiceLines!A:A)-1'],
]

export async function ensureSpreadsheetSetup(): Promise<{
  tabsCreated: string[]
  summaryCreated: boolean
}> {
  const existing = await getSheetNames()
  const tabsCreated: string[] = []

  for (const tab of DATA_TABS) {
    if (existing.includes(tab.name)) {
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

  if (!existing.includes('Summary')) {
    await createSheet('Summary')
    await appendRows('Summary', SUMMARY_ROWS, 'USER_ENTERED')
    summaryCreated = true
  }

  if (tabsCreated.length > 0 || summaryCreated) {
    console.log(
      `[sheetsSetup] Created tabs: ${[...tabsCreated, summaryCreated ? 'Summary' : ''].filter(Boolean).join(', ')}`,
    )
  }

  return { tabsCreated, summaryCreated }
}
