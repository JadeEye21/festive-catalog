# PBI-10 Local PR

## Title

`feat(pbi-10): implement home dashboard with financial and payment insights`

## Scope

Build Home Dashboard with quick actions visible on first load, financial summary cards, stock alerts, and buying/selling UPI-vs-CASH split using simple 1D percentage bars.

## Changes

- Replaced `HomeScreen` placeholder with live dashboard driven by IndexedDB.
- Added first-load visible quick actions:
  - `Add Stock`
  - `New Sale`
  - `Update Prices`
- Implemented financial cards:
  - `Total revenue`
  - `Total cost`
  - `Gross profit`
  - `Loss`
- Implemented stock summary:
  - total catalog items
  - current packs
  - low-stock count
  - out-of-stock count
- Added payment split section (simple 1D bars, no chart dependency):
  - `Selling payment split` (UPI/CASH) from invoices
  - `Buying payment split` (UPI/CASH) from stock purchase entries
- Added stock alert list for low/out-of-stock items.
- Explicitly removed "Today" card per latest approved scope.

## Acceptance Criteria Check

- [x] No "Today" card shown
- [x] Quick action buttons visible immediately on load
- [x] Buying payment split shown as UPI/CASH percentage bars
- [x] Selling payment split shown as UPI/CASH percentage bars
- [x] Revenue/cost/profit/loss cards render from live local data
- [x] Stock alert summary and item-level alerts are visible

## Code Review Checklist

- [x] Data aggregation logic is deterministic and offline-only
- [x] Payment split excludes `MIXED` from UPI/CASH bars intentionally
- [x] Layout remains mobile-first and senior-readable

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 14
- Major requirement pivots/refinements: 6
- UI polish iterations: 12
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
