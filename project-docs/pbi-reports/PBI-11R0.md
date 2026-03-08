# PBI-11R0 Report - Dashboard Stock Investment Metric

## PBI

- **ID**: PBI-11R0
- **Name**: Dashboard — show Total Stock Investment
- **Branch**: `feature/pbi-11r0-dashboard-stock-investment`

## Objective

Show total money spent on buying stock on the Home Dashboard so the user can see their investment even before any sales happen.

## Implementation Summary

- Added `totalStockInvestment` calculation in `HomeScreen`: `sum(buyingRate * quantity)` across all stock entries.
- Rendered as a purple-accent card between KPI strip and Snapshot bars.
- Responsive: `formatCompactCurrency` on mobile, full `formatCurrency` on wider screens.
- Helper text: "Total spent on buying stock".

## Commands Executed

1. `npm run lint && npm run format:check && npm run build`
   - **Result**: success

## Command Failures and Resolution

None.

## Files Changed

- `src/screens/HomeScreen.tsx`
- `project-docs/prs/PBI-11R0-local-pr.md`
- `project-docs/pbi-reports/PBI-11R0.md`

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
