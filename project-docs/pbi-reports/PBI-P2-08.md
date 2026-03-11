# PBI-P2-08 Report - Soft Delete Support

## PBI

- **ID**: PBI-P2-08
- **Name**: Soft delete support across all models/hooks/screens
- **Branch**: `feature/pbi-p2-08-soft-delete`

## Objective

Enable soft deletion so sync can push delete operations to Google Sheets with the record still available in IndexedDB.

## Implementation Summary

- Added `SoftDeletable` base interface to `models.ts`, extended by all 5 data types.
- `useItems.deleteItem()` now sets `_deleted: true` + `deletedAt` timestamp instead of removing the row.
- All 4 hooks' `useLiveQuery` filter out `_deleted` records.
- All 4 screens' direct `useLiveQuery` calls also filter out `_deleted` records.
- Total: 10 query points updated across hooks and screens.

## Commands Executed

1. `npm run format && npm run lint && npm run format:check && npm run build`
   - **Result**: success (first try)

## Files Changed

- `src/types/models.ts`
- `src/hooks/useItems.ts`
- `src/hooks/useStock.ts`
- `src/hooks/useSellingPrices.ts`
- `src/hooks/useInvoices.ts`
- `src/screens/HomeScreen.tsx`
- `src/screens/SaleScreen.tsx`
- `src/screens/PricesScreen.tsx`
- `src/screens/StockScreen.tsx`

## UAT Status

`PENDING`
