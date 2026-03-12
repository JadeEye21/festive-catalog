# PBI-P2-03 Local PR

## Title

`feat(pbi-p2-03): add sync queue table and auto-log changes from all hooks`

## Scope

Track every local write (create/update/delete) in a `syncQueue` Dexie table so the push sync service can batch-push pending changes to Google Sheets.

## Changes

- Created `src/db/syncQueue.ts`:
  - `SyncQueueEntry` type with `tableName`, `recordId`, `operation`, `timestamp`, `status`
  - `logSyncChange()` — single entry logging
  - `logSyncChanges()` — batch logging
  - `getPendingChanges()` — query pending entries
  - `markSynced()`, `markFailed()` — status updates
  - `clearSyncedEntries()` — cleanup
- Updated `src/db/database.ts`:
  - Added `syncQueue` EntityTable
  - Schema version 6 with `syncQueue` indexes
- Updated hooks with sync logging:
  - `useItems` — add/update/delete logged
  - `useStock` — addStockEntry logged
  - `useSellingPrices` — setSellingPrice + bulkSet logged
  - `useInvoices` — createInvoice logs invoice + all lines

## Acceptance Criteria Check

- [x] syncQueue Dexie table exists with proper indexes
- [x] Adding/updating/deleting an item creates queue entry
- [x] Adding stock creates queue entry
- [x] Setting selling price creates queue entry
- [x] Creating invoice creates entries for invoice + each line
- [x] Queue entries queryable by status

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
