# PBI-11R0 Local PR

## Title

`feat(pbi-11r0): add stock investment metric to dashboard`

## Scope

Show total money spent on buying stock (lifetime) on the Home Dashboard, independent of whether items have been sold.

## Changes

- Added `totalStockInvestment` calculation: `sum(buyingRate * quantity)` across all stock entries.
- Added a purple-accent card between KPI strip and Snapshot bars showing the investment total.
- Uses `formatCompactCurrency` on small screens, full currency on wider screens.

## Acceptance Criteria Check

- [x] Dashboard shows "Stock investment" value reflecting total buying spend
- [x] Value updates live when new stock is added
- [x] Existing Revenue/Cost/Profit KPIs remain unchanged
- [x] Layout stays compact and mobile-friendly
- [x] Shows 0 when no stock entries exist

## Code Review Checklist

- [x] Calculation is straightforward sum over stock entries
- [x] No regression in existing dashboard sections
- [x] Purple accent matches project color system (stock = purple)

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
