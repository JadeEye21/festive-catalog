# PBI-P2-05 Local PR

## Title

`feat(pbi-p2-05): add pull sync service to merge Sheets data into IndexedDB`

## Scope

Read all rows from each Sheets tab and merge into local IndexedDB with header-aware parsing and last-write-wins conflict resolution.

## Changes

- Created `src/services/syncPull.ts`:
  - `pullSync()` — reads all Sheets tabs, merges into IndexedDB
  - Header-aware: reads column positions from row 1, not hardcoded indexes
  - Type-aware parsing: numbers, booleans, JSON arrays handled per field
  - Conflict resolution: last-write-wins using timestamp fields
  - New remote records inserted, newer remote records update local, older remote records skipped
  - `_deleted` flag from Sheets respected
  - Returns `PullSyncResult` with per-table counts
- Updated `src/main.tsx`: exposed `pullSync` on `window`

## Acceptance Criteria Check

- [x] Records added in Sheets appear in app after pull
- [x] Records edited in Sheets update app if remote is newer
- [x] \_deleted from Sheets hides record in app
- [x] Local records not overwritten if local is newer
- [x] Returns result with inserted/updated/skipped counts
- [x] Header-aware column positioning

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
