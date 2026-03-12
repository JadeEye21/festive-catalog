# PBI-BL-02 Local PR — Delivery Charges on Invoices

## Summary

- Added optional `deliveryCharge` field to Invoice model and Sale screen
- Delivery charge input with quick-select chips from recent invoices
- Grand total = line items total + delivery charge
- Confirm dialog shows delivery breakdown when charge > 0
- Invoice record stores `deliveryCharge` for analytics and sync
- Dashboard revenue includes delivery charges (via `totalAmount`)
- Sync push adds `deliveryCharge` column to Invoices sheet
- Sync pull parses `deliveryCharge` as a number field

## Files Changed

| File                         | Change                                                          |
| ---------------------------- | --------------------------------------------------------------- |
| `src/types/models.ts`        | Added `deliveryCharge?: number` to `Invoice` and `InvoiceInput` |
| `src/db/database.ts`         | Dexie schema v7 with `deliveryCharge` on invoices               |
| `src/hooks/useInvoices.ts`   | Split total into lineItemsTotal + deliveryCharge                |
| `src/screens/SaleScreen.tsx` | Delivery input, chips, updated grand total + confirm            |
| `src/services/syncPush.ts`   | Added `deliveryCharge` to Invoices columns                      |
| `src/services/syncPull.ts`   | Added `deliveryCharge` to NUMBER_FIELDS                         |

## Test Plan

- [x] Delivery charge input visible on Sale screen
- [x] Grand total includes delivery charge
- [x] Confirm dialog shows delivery breakdown
- [x] Invoice saves with deliveryCharge stored
- [x] Dashboard revenue includes delivery
- [x] Quick-select chips appear after first invoice with delivery
- [x] Chip toggle (select/deselect) works
- [x] Form resets delivery field after invoice creation
- [x] Negative/decimal values handled gracefully

## UAT Verdict

`PASSED`
