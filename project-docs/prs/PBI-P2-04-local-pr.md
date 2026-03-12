# PBI-P2-04 Local PR

## Title

`feat(pbi-p2-04): add push sync service to write local changes to Google Sheets`

## Scope

Process the sync queue and push local data to Google Sheets tabs with auto-creation of tabs and headers.

## Changes

- Created `src/services/syncPush.ts`:
  - `pushSync(batchSize)` — processes up to N pending queue entries
  - `TABLE_CONFIGS` — maps each Dexie table to its Sheets tab name and column schema
  - `recordToRow()` — serializes any record to a string array matching column order
  - `getRecordFromDb()` — fetches full record by table name and ID
  - `ensureSheetWithHeaders()` — auto-creates tab with header row if missing
  - `findRowIndex()` — finds existing row by ID for updates
  - `processEntry()` — handles create (append), update (find + overwrite), delete (update \_deleted flag in Sheets)
  - Failed entries marked `failed` without blocking remaining entries
  - Returns `PushSyncResult` with counts and error details

## Acceptance Criteria Check

- [x] Pending queue entries pushed to correct Sheets tabs
- [x] Creates append new rows
- [x] Updates find existing row by ID and overwrite
- [x] Deletes update \_deleted column in Sheets
- [x] Tabs auto-created with headers if missing
- [x] Queue entries marked synced/failed appropriately
- [x] Callable from console for testing

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 2 (window globals for APK console, CapacitorHttp for CORS bypass)
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
