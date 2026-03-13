import {
  CircleDollarSign,
  FileText,
  Grid2X2,
  House,
  LayoutGrid,
  Package,
  ReceiptIndianRupee,
  Settings,
  ShoppingBag,
} from 'lucide-react'
import type { ComponentType } from 'react'

export type NavGroup = 'primary' | 'secondary' | 'system'

export interface NavItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string }>
  isPrimary?: boolean
  group: NavGroup
  bottomNav?: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Home', icon: House, group: 'primary', bottomNav: true },
  {
    to: '/orders',
    label: 'Orders',
    icon: ShoppingBag,
    group: 'primary',
    bottomNav: true,
  },
  {
    to: '/sale',
    label: 'New Sale',
    icon: ReceiptIndianRupee,
    isPrimary: true,
    group: 'primary',
    bottomNav: true,
  },
  {
    to: '/stock',
    label: 'Stock',
    icon: Package,
    group: 'primary',
    bottomNav: true,
  },
  {
    to: '/more',
    label: 'More',
    icon: LayoutGrid,
    group: 'primary',
    bottomNav: true,
  },
  { to: '/invoices', label: 'History', icon: FileText, group: 'secondary' },
  {
    to: '/prices',
    label: 'Prices',
    icon: CircleDollarSign,
    group: 'secondary',
  },
  { to: '/catalog', label: 'Catalog', icon: Grid2X2, group: 'secondary' },
  { to: '/settings', label: 'Settings', icon: Settings, group: 'system' },
]

export const bottomNavItems = navItems.filter((item) => item.bottomNav)

export const moreMenuPaths = ['/prices', '/catalog', '/invoices', '/settings']
