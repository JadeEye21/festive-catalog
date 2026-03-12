import {
  CircleDollarSign,
  FileText,
  Grid2X2,
  House,
  Package,
  ReceiptIndianRupee,
} from 'lucide-react'
import type { ComponentType } from 'react'

export interface NavItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string }>
  isPrimary?: boolean
  sidebarOnly?: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Home', icon: House },
  { to: '/stock', label: 'Stock', icon: Package },
  { to: '/sale', label: 'New Sale', icon: ReceiptIndianRupee, isPrimary: true },
  { to: '/prices', label: 'Prices', icon: CircleDollarSign },
  { to: '/catalog', label: 'Catalog', icon: Grid2X2 },
  { to: '/invoices', label: 'Invoices', icon: FileText, sidebarOnly: true },
]
