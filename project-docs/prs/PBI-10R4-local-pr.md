# PBI-10R4 Local PR

## Title

`fix(pbi-10r4): hide zero-stock weight options in invoice dropdown`

## Scope

Show only weights with positive available stock (`item + weight`) in the invoice line `Weight` dropdown to prevent selecting depleted pack options.

## Changes

- Updated `SaleScreen` weight option source:
  - weight dropdown options now derive from `stockByItemWeight`
  - options with `availableQty <= 0` are excluded
- Kept existing item+weight stock validation and auto-selling-price behavior intact.
- Added clearer item-level helper state:
  - when an item has no positive stock weights, show `No stock available`.

## Acceptance Criteria Check

- [x] Weight dropdown excludes zero-stock options for selected item
- [x] Existing invoice validation still prevents overselling
- [x] Pack-aware auto-price loading remains functional
- [x] Compact row layout and interaction flow unchanged

## Code Review Checklist

- [x] Net-availability source is consistent with stock deduction logic
- [x] No regression in line add/remove and modified-price marker behavior
- [x] Empty-state message is clear for zero-weight scenarios

## QA Checklist

- [x] Lint passes
- [x] Format check passes (failed once before auto-fix)
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
