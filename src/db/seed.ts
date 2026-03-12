import { db } from '@/db/database'
import { logSyncChanges } from '@/db/syncQueue'
import type {
  Invoice,
  InvoiceLine,
  Item,
  SellingPrice,
  StockEntry,
} from '@/types/models'

const SEED_MARKER_KEY = '__seed_v1'

function uuid() {
  return crypto.randomUUID()
}

function isoDate(daysAgo = 0) {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  return d.toISOString()
}

export async function seedDatabase() {
  const existingItems = await db.items.count()
  if (existingItems > 0) {
    console.log('[seed] Database already has data, skipping.')
    return false
  }

  const itemChakli: Item = {
    id: uuid(),
    name: 'Chakli',
    aliases: ['chakali', 'chaklee', 'chakri'],
    category: 'savoury',
    unit: 'pcs',
    createdAt: isoDate(30),
    updatedAt: isoDate(30),
  }
  const itemChivda: Item = {
    id: uuid(),
    name: 'Chivda',
    aliases: ['chiwda', 'chivada', 'poha chivda'],
    category: 'savoury',
    unit: 'pcs',
    createdAt: isoDate(30),
    updatedAt: isoDate(30),
  }
  const itemLadoo: Item = {
    id: uuid(),
    name: 'Ladoo',
    aliases: ['laddoo', 'laddu', 'ladu'],
    category: 'sweet',
    unit: 'pcs',
    createdAt: isoDate(28),
    updatedAt: isoDate(28),
  }
  const itemKaranji: Item = {
    id: uuid(),
    name: 'Karanji',
    aliases: ['karanjee', 'gujiya', 'karnji'],
    category: 'sweet',
    unit: 'pcs',
    createdAt: isoDate(28),
    updatedAt: isoDate(28),
  }
  const itemShankarpali: Item = {
    id: uuid(),
    name: 'Shankarpali',
    aliases: ['shankarpale', 'shankarpaali', 'shakarpara'],
    category: 'sweet',
    unit: 'pcs',
    createdAt: isoDate(25),
    updatedAt: isoDate(25),
  }
  const itemKajuKatli: Item = {
    id: uuid(),
    name: 'Kaju Katli',
    aliases: ['kaju barfi', 'cashew katli', 'kaju katali'],
    category: 'dry fruits',
    unit: 'pcs',
    createdAt: isoDate(20),
    updatedAt: isoDate(20),
  }
  const itemAnarseDani: Item = {
    id: uuid(),
    name: 'Anarse',
    aliases: ['anarsa', 'anarshe'],
    category: 'special',
    unit: 'pcs',
    createdAt: isoDate(18),
    updatedAt: isoDate(18),
  }

  const allItems = [
    itemChakli,
    itemChivda,
    itemLadoo,
    itemKaranji,
    itemShankarpali,
    itemKajuKatli,
    itemAnarseDani,
  ]

  const stockEntries: StockEntry[] = [
    {
      id: uuid(),
      itemId: itemChakli.id,
      buyingRate: 180,
      quantity: 10,
      packLabel: '500gms',
      purchasePaymentMethod: 'UPI',
      supplierName: 'Sharma Traders',
      dateAdded: isoDate(25),
    },
    {
      id: uuid(),
      itemId: itemChakli.id,
      buyingRate: 100,
      quantity: 8,
      packLabel: '250gms',
      purchasePaymentMethod: 'CASH',
      supplierName: 'Sharma Traders',
      dateAdded: isoDate(20),
    },
    {
      id: uuid(),
      itemId: itemChivda.id,
      buyingRate: 150,
      quantity: 12,
      packLabel: '500gms',
      purchasePaymentMethod: 'UPI',
      supplierName: 'Patil Store',
      dateAdded: isoDate(24),
    },
    {
      id: uuid(),
      itemId: itemChivda.id,
      buyingRate: 80,
      quantity: 6,
      packLabel: '250gms',
      purchasePaymentMethod: 'CASH',
      supplierName: 'Patil Store',
      dateAdded: isoDate(22),
    },
    {
      id: uuid(),
      itemId: itemLadoo.id,
      buyingRate: 200,
      quantity: 8,
      packLabel: '500gms',
      purchasePaymentMethod: 'UPI',
      supplierName: 'Deshmukh Sweets',
      dateAdded: isoDate(22),
    },
    {
      id: uuid(),
      itemId: itemKaranji.id,
      buyingRate: 220,
      quantity: 6,
      packLabel: '500gms',
      purchasePaymentMethod: 'CASH',
      supplierName: 'Deshmukh Sweets',
      dateAdded: isoDate(20),
    },
    {
      id: uuid(),
      itemId: itemShankarpali.id,
      buyingRate: 160,
      quantity: 10,
      packLabel: '500gms',
      purchasePaymentMethod: 'UPI',
      supplierName: 'Kulkarni Foods',
      dateAdded: isoDate(18),
    },
    {
      id: uuid(),
      itemId: itemKajuKatli.id,
      buyingRate: 450,
      quantity: 4,
      packLabel: '250gms',
      purchasePaymentMethod: 'UPI',
      supplierName: 'Royal Dry Fruits',
      dateAdded: isoDate(15),
    },
    {
      id: uuid(),
      itemId: itemAnarseDani.id,
      buyingRate: 300,
      quantity: 5,
      packLabel: '500gms',
      purchasePaymentMethod: 'CASH',
      supplierName: 'Deshmukh Sweets',
      dateAdded: isoDate(14),
    },
  ]

  const sellingPrices: SellingPrice[] = [
    {
      id: uuid(),
      itemId: itemChakli.id,
      packLabel: '500gms',
      sellingPrice: 250,
      effectiveFrom: isoDate(25),
    },
    {
      id: uuid(),
      itemId: itemChakli.id,
      packLabel: '250gms',
      sellingPrice: 140,
      effectiveFrom: isoDate(20),
    },
    {
      id: uuid(),
      itemId: itemChivda.id,
      packLabel: '500gms',
      sellingPrice: 220,
      effectiveFrom: isoDate(24),
    },
    {
      id: uuid(),
      itemId: itemChivda.id,
      packLabel: '250gms',
      sellingPrice: 120,
      effectiveFrom: isoDate(22),
    },
    {
      id: uuid(),
      itemId: itemLadoo.id,
      packLabel: '500gms',
      sellingPrice: 300,
      effectiveFrom: isoDate(22),
    },
    {
      id: uuid(),
      itemId: itemKaranji.id,
      packLabel: '500gms',
      sellingPrice: 320,
      effectiveFrom: isoDate(20),
    },
    {
      id: uuid(),
      itemId: itemShankarpali.id,
      packLabel: '500gms',
      sellingPrice: 240,
      effectiveFrom: isoDate(18),
    },
    {
      id: uuid(),
      itemId: itemKajuKatli.id,
      packLabel: '250gms',
      sellingPrice: 650,
      effectiveFrom: isoDate(15),
    },
    {
      id: uuid(),
      itemId: itemAnarseDani.id,
      packLabel: '500gms',
      sellingPrice: 400,
      effectiveFrom: isoDate(14),
    },
  ]

  const splitEntries: StockEntry[] = [
    {
      id: uuid(),
      itemId: itemChakli.id,
      buyingRate: 90,
      quantity: 4,
      packLabel: '250gms',
      purchasePaymentMethod: 'UPI',
      supplierName: 'Sharma Traders',
      dateAdded: isoDate(12),
      notes: 'Split: 2x500gms → 4x250gms',
    },
    {
      id: uuid(),
      itemId: itemChivda.id,
      buyingRate: 75,
      quantity: 6,
      packLabel: '250gms',
      purchasePaymentMethod: 'UPI',
      supplierName: 'Patil Store',
      dateAdded: isoDate(11),
      notes: 'Split: 3x500gms → 6x250gms',
    },
  ]

  const inv1Id = uuid()
  const inv2Id = uuid()
  const inv3Id = uuid()
  const inv4Id = uuid()
  const inv5Id = uuid()

  const invoices: Invoice[] = [
    {
      id: inv1Id,
      invoiceNumber: 'INV-2026-001',
      customerName: 'Sunita Joshi',
      customerPhone: '9876543210',
      date: isoDate(10),
      paymentMethod: 'UPI',
      totalAmount: 250 * 2 + 300 * 1,
      createdAt: isoDate(10),
    },
    {
      id: inv2Id,
      invoiceNumber: 'INV-2026-002',
      customerName: 'Ramesh Kulkarni',
      date: isoDate(7),
      paymentMethod: 'CASH',
      totalAmount: 220 * 3 + 320 * 2,
      createdAt: isoDate(7),
    },
    {
      id: inv3Id,
      invoiceNumber: 'INV-2026-003',
      customerName: 'Priya Deshpande',
      customerPhone: '9988776655',
      specialRequest: 'Gift wrapping please',
      date: isoDate(3),
      paymentMethod: 'UPI',
      totalAmount: 650 * 1 + 240 * 2 + 140 * 3,
      createdAt: isoDate(3),
    },
    {
      id: inv4Id,
      invoiceNumber: 'INV-2026-004',
      customerName: 'Meena Patil',
      customerPhone: '9123456789',
      date: isoDate(2),
      paymentMethod: 'UPI',
      deliveryCharge: 50,
      totalAmount: 120 * 2 + 400 * 1 + 50,
      createdAt: isoDate(2),
    },
    {
      id: inv5Id,
      invoiceNumber: 'INV-2026-005',
      customerName: 'Ajay Sharma',
      date: isoDate(1),
      paymentMethod: 'CASH',
      totalAmount: 140 * 2 + 300 * 1,
      createdAt: isoDate(1),
    },
  ]

  const invoiceLines: InvoiceLine[] = [
    {
      id: uuid(),
      invoiceId: inv1Id,
      itemId: itemChakli.id,
      weightLabel: '500gms',
      quantity: 2,
      unitPrice: 250,
      subtotal: 500,
      unitBuyingCostAtSale: 180,
      totalCostAtSale: 360,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv1Id,
      itemId: itemLadoo.id,
      weightLabel: '500gms',
      quantity: 1,
      unitPrice: 300,
      subtotal: 300,
      unitBuyingCostAtSale: 200,
      totalCostAtSale: 200,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv2Id,
      itemId: itemChivda.id,
      weightLabel: '500gms',
      quantity: 3,
      unitPrice: 220,
      subtotal: 660,
      unitBuyingCostAtSale: 150,
      totalCostAtSale: 450,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv2Id,
      itemId: itemKaranji.id,
      weightLabel: '500gms',
      quantity: 2,
      unitPrice: 320,
      subtotal: 640,
      unitBuyingCostAtSale: 220,
      totalCostAtSale: 440,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv3Id,
      itemId: itemKajuKatli.id,
      weightLabel: '250gms',
      quantity: 1,
      unitPrice: 650,
      subtotal: 650,
      unitBuyingCostAtSale: 450,
      totalCostAtSale: 450,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv3Id,
      itemId: itemShankarpali.id,
      weightLabel: '500gms',
      quantity: 2,
      unitPrice: 240,
      subtotal: 480,
      unitBuyingCostAtSale: 160,
      totalCostAtSale: 320,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv3Id,
      itemId: itemChakli.id,
      weightLabel: '250gms',
      quantity: 3,
      unitPrice: 140,
      subtotal: 420,
      unitBuyingCostAtSale: 100,
      totalCostAtSale: 300,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv4Id,
      itemId: itemChivda.id,
      weightLabel: '250gms',
      quantity: 2,
      unitPrice: 120,
      subtotal: 240,
      unitBuyingCostAtSale: 75,
      totalCostAtSale: 150,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv4Id,
      itemId: itemAnarseDani.id,
      weightLabel: '500gms',
      quantity: 1,
      unitPrice: 400,
      subtotal: 400,
      unitBuyingCostAtSale: 300,
      totalCostAtSale: 300,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv5Id,
      itemId: itemChakli.id,
      weightLabel: '250gms',
      quantity: 2,
      unitPrice: 140,
      subtotal: 280,
      unitBuyingCostAtSale: 100,
      totalCostAtSale: 200,
      costMethod: 'WEIGHTED_AVG',
    },
    {
      id: uuid(),
      invoiceId: inv5Id,
      itemId: itemLadoo.id,
      weightLabel: '500gms',
      quantity: 1,
      unitPrice: 300,
      subtotal: 300,
      unitBuyingCostAtSale: 200,
      totalCostAtSale: 200,
      costMethod: 'WEIGHTED_AVG',
    },
  ]

  await db.transaction(
    'rw',
    [
      db.items,
      db.stockEntries,
      db.sellingPrices,
      db.invoices,
      db.invoiceLines,
      db.syncQueue,
    ],
    async () => {
      await db.items.bulkAdd(allItems)
      await db.stockEntries.bulkAdd([...stockEntries, ...splitEntries])
      await db.sellingPrices.bulkAdd(sellingPrices)
      await db.invoices.bulkAdd(invoices)
      await db.invoiceLines.bulkAdd(invoiceLines)

      await logSyncChanges([
        ...allItems.map((r) => ({
          tableName: 'items' as const,
          recordId: r.id,
          operation: 'create' as const,
        })),
        ...[...stockEntries, ...splitEntries].map((r) => ({
          tableName: 'stockEntries' as const,
          recordId: r.id,
          operation: 'create' as const,
        })),
        ...sellingPrices.map((r) => ({
          tableName: 'sellingPrices' as const,
          recordId: r.id,
          operation: 'create' as const,
        })),
        ...invoices.map((r) => ({
          tableName: 'invoices' as const,
          recordId: r.id,
          operation: 'create' as const,
        })),
        ...invoiceLines.map((r) => ({
          tableName: 'invoiceLines' as const,
          recordId: r.id,
          operation: 'create' as const,
        })),
      ])
    },
  )

  localStorage.setItem(SEED_MARKER_KEY, 'true')
  console.log(
    `[seed] Seeded ${allItems.length} items, ${stockEntries.length + splitEntries.length} stock entries (${splitEntries.length} splits), ${sellingPrices.length} prices, ${invoices.length} invoices, ${invoiceLines.length} invoice lines.`,
  )
  return true
}

export async function clearSeedData() {
  await db.transaction(
    'rw',
    [db.items, db.stockEntries, db.sellingPrices, db.invoices, db.invoiceLines],
    async () => {
      await db.invoiceLines.clear()
      await db.invoices.clear()
      await db.sellingPrices.clear()
      await db.stockEntries.clear()
      await db.items.clear()
    },
  )
  localStorage.removeItem(SEED_MARKER_KEY)
  console.log('[seed] All data cleared.')
  return true
}
