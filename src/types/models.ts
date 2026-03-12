export type ISODateString = string

export type PaymentMethod = 'UPI' | 'CASH' | 'MIXED'
export type PurchasePaymentMethod = 'UPI' | 'CASH'

export interface SoftDeletable {
  _deleted?: boolean
  deletedAt?: ISODateString
}

export interface Item extends SoftDeletable {
  id: string
  name: string
  aliases: string[]
  category?: string
  unit: string
  photoDataUrl?: string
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

export interface StockEntry extends SoftDeletable {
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

export interface SellingPrice extends SoftDeletable {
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

export interface Invoice extends SoftDeletable {
  id: string
  invoiceNumber: string
  customerName: string
  customerPhone?: string
  specialRequest?: string
  date: ISODateString
  paymentMethod: PaymentMethod
  deliveryCharge?: number
  totalAmount: number
  createdAt: ISODateString
}

export interface InvoiceInput {
  customerName: string
  customerPhone?: string
  specialRequest?: string
  date?: ISODateString
  paymentMethod: PaymentMethod
  deliveryCharge?: number
}

export type CostMethod = 'WEIGHTED_AVG'

export interface InvoiceLine extends SoftDeletable {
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
