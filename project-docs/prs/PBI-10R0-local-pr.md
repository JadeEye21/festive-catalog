# PBI-10R0 Local PR

## Title

`feat(pbi-10r0): enable stock quick-add from stock card tap`

## Scope

Allow users to start Add Stock flow directly from an item card in Stock screen by tapping the stock area.

## Changes

- Updated `src/screens/StockScreen.tsx`:
  - Added `openQuickAddForItem(itemId, itemName)` helper.
  - Tapping stock summary area on an item card now:
    - opens Add Stock form
    - preselects tapped item
    - hides inline item add mode if open
    - smooth-scrolls to Add Stock form
    - shows feedback toast (`Adding stock for <item>`)
  - Added keyboard accessibility on stock summary area (`Enter` / `Space`).
  - Prevented accidental quick-add trigger when clicking `View more/less` button.
  - Added form section ref for smooth scroll targeting.

## Acceptance Criteria Check

- [x] Tapping stock area preselects that item in Add Stock form
- [x] User is brought to Add Stock form directly
- [x] Existing Show History behavior remains intact
- [x] No schema/data model changes

## Code Review Checklist

- [x] Interaction is mobile-first with a large tap target
- [x] Existing controls inside card keep working independently
- [x] Accessibility keyboard triggers are supported

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 1
- Major requirement pivots/refinements: 1
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
