# PBI-P2-07 Local PR

## Title

`feat(pbi-p2-07): auto-create spreadsheet tabs and Summary with formulas`

## Scope

Idempotent spreadsheet setup that creates all data tabs with headers and a Summary tab with auto-calculating Google Sheets formulas.

## Changes

- Created `src/services/sheetsSetup.ts`:
  - `ensureSpreadsheetSetup()` — creates missing tabs with headers, creates Summary tab with formulas
  - Idempotent: skips existing tabs, adds headers only if tab is empty
  - Summary formulas: total items, active items, stock investment, revenue, cost, profit, UPI/Cash breakdown, invoice/line counts
- Updated `src/hooks/useSync.ts`: runs `ensureSpreadsheetSetup()` before push on every sync
- Updated `src/main.tsx`: exposed `ensureSpreadsheetSetup` on window

## Acceptance Criteria Check

- [x] First sync creates all missing data tabs with headers
- [x] Summary tab created with working formulas
- [x] Subsequent syncs skip existing tabs (idempotent)
- [x] Formulas auto-update as data changes in Sheets

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 3 (invoice transaction scope, formula RAW vs USER_ENTERED, IFERROR for empty cells)
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
