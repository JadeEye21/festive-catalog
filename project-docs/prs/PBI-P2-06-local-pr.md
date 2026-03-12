# PBI-P2-06 Local PR

## Title

`feat(pbi-p2-06): add sync status UI with manual sync button and auto-sync`

## Scope

User-facing sync controls in the app header with visual status, manual trigger, pending count badge, and automatic background sync.

## Changes

- Created `src/hooks/useSync.ts`:
  - `SyncState`: idle / syncing / error / not-configured
  - `runSync()` — push then pull, with error handling
  - Auto-sync every 5 minutes when online and configured
  - Pending queue count polling every 10 seconds
  - Last sync timestamp persisted in localStorage
- Created `src/components/shared/SyncButton.tsx`:
  - Color-coded icon: green checkmark (synced), amber refresh (pending), spinning loader (syncing), red triangle (error), gray cloud-off (not configured)
  - Amber badge with pending count when > 0
  - Tooltip with status + last sync relative time
- Updated `src/components/layout/AppShell.tsx`:
  - SyncButton added to header between title and settings gear
  - Toast notification on sync completion

## Acceptance Criteria Check

- [x] Header shows sync status icon with color coding
- [x] Tapping icon triggers manual push + pull sync
- [x] Pending queue count shown as badge
- [x] Last sync timestamp available via tooltip
- [x] Auto-sync every 5 minutes when online
- [x] Toast on sync completion
- [x] Disabled when not configured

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
