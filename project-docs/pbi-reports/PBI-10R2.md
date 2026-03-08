# PBI-10R2 Report - Invoice Price Edit Tracking

## PBI

- **ID**: PBI-10R2
- **Name**: Invoice price auto-load + modified tracking + single-row delete reset
- **Branch**: `feature/pbi-10r2-invoice-price-autoload-and-delete-reset`

## Objective

Ensure invoice prices continue auto-loading from saved prices, record when price was manually modified, and make single-row delete safer by resetting row values instead of removing the only row.

## Implementation Summary

- `SaleScreen` updates:
  - Added per-line `autoLoadedPrice` and `isPriceModified` state.
  - Kept existing auto-load behavior from saved prices on item select.
  - Added `onSellingPriceChange` to toggle modified flag based on diff from auto-loaded value.
  - Added `Modified` badge in line UI when user-edited price differs from auto-loaded value.
  - Updated delete behavior:
    - one row: reset values
    - multiple rows: remove row.
  - Included `isPriceModified` in invoice create payload.

- `useInvoices` updates:
  - Persists `isPriceModified` on stored `invoiceLines`.

- Type updates:
  - Added `isPriceModified?: boolean` to `InvoiceLine` and `InvoiceLineInput`.

## Commands Executed

1. `npm run lint && npm run format:check && npm run build`
   - **Result**: success

## Command Failures and Resolution

- None.

## Files Changed

- `src/screens/SaleScreen.tsx`
- `src/hooks/useInvoices.ts`
- `src/types/models.ts`
- `project-docs/prs/PBI-10R2-local-pr.md`
- `project-docs/pbi-reports/PBI-10R2.md`

## UAT Status

`UAT PASSED`

## User Testing Gate

Mandatory UAT completed.

Client verdict: `passed`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 1
- Major requirement pivots/refinements: 0
- UI polish iterations: 1
- UAT cycle count: 1
- Final UAT verdict: `passed`
