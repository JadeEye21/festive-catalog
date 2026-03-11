export type ISODateString = string

export type PaymentMethod = 'UPI' | 'CASH' | 'MIXED'
export type PurchasePaymentMethod = 'UPI' | 'CASH'

export interface Item {
  id: string
  name: string
  aliases: string[]
  category?: string
  unit: string
  photoDataUrl?: string
  photoDriveUrl?: string
  createdAt: ISODateString
  updatedAt: ISODateString
}

export interface ItemInput {
  name: string
  aliases?: string[]
  category?: string
  unit?: string
  photoDataUrl?: string
}

export interface StockEntry {
  id: string
  itemId: string
  buyingRate: number
  quantity: number
  packLabel?: string
  purchasePaymentMethod?: PurchasePaymentMethod
  supplierName?: string
  dateAdded: ISODateString
  notes?: string
}

export interface StockEntryInput {
  itemId: string
  buyingRate: number
  quantity: number
  packLabel: string
  purchasePaymentMethod: PurchasePaymentMethod
  supplierName: string
  dateAdded?: ISODateString
  notes?: string
}

export interface SellingPrice {
  id: string
  itemId: string
  packLabel?: string
  sellingPrice: number
  effectiveFrom: ISODateString
}

export interface SellingPriceInput {
  itemId: string
  packLabel?: string
  sellingPrice: number
  effectiveFrom?: ISODateString
}

export interface Invoice {
  id: string
  invoiceNumber: string
  customerName: string
  customerPhone?: string
  specialRequest?: string
  date: ISODateString
  paymentMethod: PaymentMethod
  totalAmount: number
  createdAt: ISODateString
}

export interface InvoiceInput {
  customerName: string
  customerPhone?: string
  specialRequest?: string
  date?: ISODateString
  paymentMethod: PaymentMethod
}

export type CostMethod = 'WEIGHTED_AVG'

export interface InvoiceLine {
  id: string
  invoiceId: string
  itemId: string
  weightLabel?: string
  quantity: number
  unitPrice: number
  isPriceModified?: boolean
  subtotal: number
  unitBuyingCostAtSale?: number
  totalCostAtSale?: number
  costMethod?: CostMethod
}

export interface InvoiceLineInput {
  itemId: string
  weightLabel: string
  quantity: number
  unitPrice: number
  isPriceModified?: boolean
}
