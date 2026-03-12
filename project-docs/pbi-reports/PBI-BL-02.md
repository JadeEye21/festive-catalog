# PBI-BL-02 Report - Delivery Charges on Invoices

## PBI

- **ID**: PBI-BL-02
- **Name**: Delivery charges field on invoices
- **Branch**: `feature/pbi-bl-02-delivery-charges`

## Objective

Add optional delivery charge to invoices so delivery costs are captured in the total, stored for analytics, and synced to Sheets.

## Implementation Summary

- Added optional `deliveryCharge` field to `Invoice` and `InvoiceInput` types
- Bumped Dexie schema to v7 with `deliveryCharge` index on invoices
- `useInvoices` hook splits total into lineItemsTotal + deliveryCharge
- Sale screen: delivery input with quick-select chips from recent invoices
- Grand total, confirm dialog, and invoice record all include delivery charge
- Sync push/pull updated with `deliveryCharge` column on Invoices tab
- Dashboard revenue automatically includes delivery (uses `totalAmount`)

## UAT Status

`UAT PASSED`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 2 (hint style for delivery suggestions)
- Major requirement pivots/refinements: 0
- UI polish iterations: 2 (text link -> tappable chips)
- UAT cycle count: 1
- Final UAT verdict: `passed`
