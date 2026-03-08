# PBI-10R3 Report - Pack-wise Selling Prices

## PBI

- **ID**: PBI-10R3
- **Name**: Pack-wise selling prices
- **Branch**: `feature/pbi-10r3-pack-wise-selling-prices`

## Objective

Enable separate selling prices for different pack sizes of the same item and ensure invoice auto-load uses the selected pack’s latest price.

## Implementation Summary

- Extended selling price model:
  - `SellingPrice.packLabel?: string`
  - `SellingPriceInput.packLabel?: string`
- Added DB schema version `5`:
  - `sellingPrices` now indexed by `[itemId+packLabel+effectiveFrom]`
- Updated price hook:
  - normalized pack labels
  - latest map by `item + pack`
  - exact-pack lookup with item-default fallback
- Updated prices UI:
  - one card per item
  - pack rows inside same card (`Default`, `250gms`, `500gms`, etc.)
  - independent update action per pack row
- Updated sale UI:
  - auto-load sell price based on selected item + selected weight
  - weight change triggers fresh auto-load
  - preserves modified marker behavior from prior refinement

## Commands Executed

1. `npm run lint && npm run format:check && npm run build`
   - **Result**: failed once (`format:check`)
2. `npm run format && npm run lint && npm run format:check && npm run build`
   - **Result**: success

## Command Failures and Resolution

- `format:check` failed due to formatting in `src/screens/PricesScreen.tsx`.
- Fixed by running `npm run format`, then reran full QA successfully.

## Files Changed

- `src/types/models.ts`
- `src/db/database.ts`
- `src/hooks/useSellingPrices.ts`
- `src/screens/PricesScreen.tsx`
- `src/screens/SaleScreen.tsx`
- `project-docs/prs/PBI-10R3-local-pr.md`
- `project-docs/pbi-reports/PBI-10R3.md`

## UAT Status

`UAT PASSED`

## User Testing Gate

Mandatory UAT completed.

Client verdict: `passed`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 1
- Major requirement pivots/refinements: 1
- UI polish iterations: 1
- UAT cycle count: 1
- Final UAT verdict: `passed`
