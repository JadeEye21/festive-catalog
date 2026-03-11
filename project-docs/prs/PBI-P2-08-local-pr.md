# PBI-P2-08 Local PR

## Title

`feat(pbi-p2-08): add soft delete support across all models, hooks, and screens`

## Scope

Replace hard deletes with soft deletes so sync can push deletion records to Sheets. All queries filter out `_deleted` records.

## Changes

- Added `SoftDeletable` interface (`_deleted?: boolean`, `deletedAt?: string`) to `models.ts`
- Extended all 5 data interfaces: `Item`, `StockEntry`, `SellingPrice`, `Invoice`, `InvoiceLine`
- Updated `useItems.deleteItem()`: soft-delete via `db.items.update()` instead of `db.items.delete()`
- Updated all `useLiveQuery` calls to filter `!_deleted`:
  - `useItems`, `useStock`, `useSellingPrices`, `useInvoices` (hooks)
  - `HomeScreen`, `SaleScreen`, `PricesScreen`, `StockScreen` (direct DB queries)

## Acceptance Criteria Check

- [x] Deleting item soft-deletes (record stays in DB, hidden from UI)
- [x] All screens filter out soft-deleted records
- [x] Dashboard calculations exclude soft-deleted data
- [x] Sync queue delete entries now have recoverable DB records

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
