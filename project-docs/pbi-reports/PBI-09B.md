# PBI-09B Report - Invoice Processing

## PBI

- **ID**: PBI-09B
- **Name**: Invoice processing logic
- **Branch**: `feature/pbi-09b-invoice-processing`

## Objective

Implement invoice save behavior so invoice data is stored for audit/analytics, stock is reduced only on successful invoice generation, and New Sale form resets after success.

## Implementation Summary

- Added invoice audit fields:
  - `Invoice.specialRequest`
  - `InvoiceLine.weightLabel`
  - `InvoiceLine.unitBuyingCostAtSale`
  - `InvoiceLine.totalCostAtSale`
  - `InvoiceLine.costMethod`
- Bumped Dexie schema to version 3 with invoice/invoice-line field/index updates.
- Implemented processing rules in `useInvoices`:
  - strict input validation
  - stock validation by `item + weight`
  - weighted-average cost snapshot capture at sale time
  - single transaction to write invoice + lines
- Integrated save flow in `SaleScreen`:
  - confirmation dialog before final save
  - success toast with generated invoice number
  - full form reset after success
  - availability display updated to include prior sold quantities by weight

## Decisions and Rationale

1. **Persist buying-cost snapshot per invoice line**
   - Keeps historical profit/cost stable even if future stock costs change.
2. **Use weighted-average costing per `item + weight`**
   - Simple, deterministic, and works with current stock-entry model.
3. **Weight-aware stock validation**
   - Prevents selling `1kg` packs using available `500gms` quantity.
4. **Transactional save**
   - Avoids partial writes (invoice saved without lines, or vice versa).

## Commands Executed

1. `npm run lint && npm run format:check && npm run build`
   - **Result**: failed once (`format:check`)
2. `npm run format && npm run lint && npm run format:check && npm run build`
   - **Result**: success

## Command Failures and Resolution

- `npm run format:check` failed due to formatting in:
  - `src/hooks/useInvoices.ts`
  - `src/screens/SaleScreen.tsx`
- Resolved by running `npm run format` and re-running full QA suite.

## Files Changed

- `src/types/models.ts`
- `src/db/database.ts`
- `src/hooks/useInvoices.ts`
- `src/screens/SaleScreen.tsx`
- `project-docs/prs/PBI-09B-local-pr.md`
- `project-docs/pbi-reports/PBI-09B.md`

## UAT Status

`UAT PASSED`

## User Testing Gate

Mandatory UAT completed.

Client verdict: `passed`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 1
- UI polish iterations: 0
- UAT cycle count: 1
- Final UAT verdict: `passed`
