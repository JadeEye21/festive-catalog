# PBI-P2-05 Report - Pull Sync Service

## PBI

- **ID**: PBI-P2-05
- **Name**: Pull sync service (Sheets -> app)
- **Branch**: `feature/pbi-p2-05-pull-sync`

## Objective

Enable two-way sync by pulling data from Google Sheets into IndexedDB with conflict resolution.

## Implementation Summary

- Created `src/services/syncPull.ts` with header-aware row parsing, type coercion, and last-write-wins merge.
- Reads column positions dynamically from header row (resilient to column reordering).
- Parses numbers, booleans, JSON arrays per field type.
- Processes all 5 tables: Items, StockEntries, SellingPrices, Invoices, InvoiceLines.
- Does NOT create sync queue entries (prevents push-back loops).
- Exposed `pullSync` on `window` for console testing.

## Commands Executed

1. `npm run format && npm run lint && npm run format:check && npm run build`
   - **Result**: success (first try)

## Files Changed

- `src/services/syncPull.ts` (new)
- `src/main.tsx`
- `project-docs/prs/PBI-P2-05-local-pr.md`
- `project-docs/pbi-reports/PBI-P2-05.md`

## UAT Status

`PENDING`
