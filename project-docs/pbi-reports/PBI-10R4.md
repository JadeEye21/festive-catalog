# PBI-10R4 Report - Invoice Zero-Stock Weight Cleanup

## PBI

- **ID**: PBI-10R4
- **Name**: Hide zero-stock weights in invoice dropdown
- **Branch**: `feature/pbi-10r4-invoice-hide-zero-stock-weights`

## Objective

Prevent invoice line weight selection of depleted pack options by showing only positive-availability weights for the selected item.

## Implementation Summary

- Updated invoice weight suggestions in `SaleScreen` to use net available stock (`stockByItemWeight`) instead of raw stock history labels.
- Filtered out weights where net availability is `<= 0`.
- Preserved existing behavior:
  - stock-aware invoice validation
  - pack-aware auto price loading
  - compact invoice row layout and existing controls
- Added clearer inline helper message when an item has no available stock weights.

## Commands Executed

1. `npm run lint && npm run format:check && npm run build`
   - **Result**: failed once (`format:check`)
2. `npm run format && npm run lint && npm run format:check && npm run build`
   - **Result**: success

## Command Failures and Resolution

- `format:check` failed due to Prettier formatting in `src/screens/SaleScreen.tsx`.
- Resolved by running `npm run format`, then rerunning the full QA command set successfully.
- As per project rule, user was notified and asked to run failed check locally once.

## Files Changed

- `src/screens/SaleScreen.tsx`
- `project-docs/prs/PBI-10R4-local-pr.md`
- `project-docs/pbi-reports/PBI-10R4.md`

## UAT Status

`UAT PASSED`

## User Testing Gate

Mandatory UAT completed.

Client verdict: `passed`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycle count: 1
- Final UAT verdict: `passed`
