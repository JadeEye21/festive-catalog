# PBI-P2-07C Local PR

## Title

`feat(pbi-p2-07c): smart pull auto-fills missing fields for Sheets-added rows`

## Scope

Pull sync now auto-generates missing fields (id, timestamps, aliases, defaults) for rows added manually in Sheets, then queues them for push-back so Sheets gets the completed data.

## Changes

- Updated `src/services/syncPull.ts`:
  - `autoFillRecord()` — per-table defaults: UUID for id, timestamps, unit, aliases, paymentMethod
  - `hasMinimumData()` — validates minimum required fields before processing
  - Blank id rows accepted and auto-assigned UUID
  - Auto-filled inserts logged to sync queue (so next push writes completed row back to Sheets)
  - `PullTableResult` and `PullSyncResult` now include `autoFilled` count
  - Empty rows skipped entirely

## Acceptance Criteria Check

- [x] Row with only name+category in Items tab gets id, aliases, unit, timestamps auto-filled
- [x] Auto-filled record appears in app Catalog
- [x] Next push sync writes completed data back to Sheets
- [x] Minimum data validation prevents garbage rows
- [x] Auto-filled count reported in sync result

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 1 (sync queue loop bug — switched to in-place row write-back)
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
