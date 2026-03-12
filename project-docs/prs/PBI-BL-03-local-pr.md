# PBI-BL-03 Local PR — Invoice History Screen

## Summary

- New `/invoices` screen with searchable list of all past invoices
- New `/invoices/:id` detail screen with line items table, delivery charge, grand total
- Each invoice card shows item count, profit (₹ + %), payment badge
- Home Dashboard quick-actions row includes "Invoices" link (4-col grid)
- Desktop sidebar shows Invoices; mobile bottom nav unchanged (5 items)
- Share button on detail view (disabled, wired up in BL-04)

## Files Changed

| File                                  | Change                                                       |
| ------------------------------------- | ------------------------------------------------------------ |
| `src/screens/InvoicesScreen.tsx`      | New — list view with Fuse.js search, profit/margin per card  |
| `src/screens/InvoiceDetailScreen.tsx` | New — detail view with line items, totals, share placeholder |
| `src/App.tsx`                         | Added `/invoices` and `/invoices/:id` routes                 |
| `src/components/layout/navConfig.ts`  | Added Invoices nav item with `sidebarOnly` flag              |
| `src/components/layout/BottomNav.tsx` | Filters out `sidebarOnly` items                              |
| `src/screens/HomeScreen.tsx`          | Added Invoices to quick-actions (4-col grid)                 |

## Test Plan

- [x] Invoice list shows all invoices newest-first
- [x] Search filters by customer name and invoice number
- [x] Empty state when no invoices
- [x] Each card shows item count, profit margin, payment badge
- [x] Tap invoice navigates to detail view
- [x] Detail view shows header, line items, delivery, total
- [x] Share button visible but disabled
- [x] Back link returns to list
- [x] Home quick-action "Invoices" link works
- [x] Desktop sidebar shows Invoices
- [x] Mobile bottom nav unchanged (5 items)

## UAT Verdict

`PASSED`
