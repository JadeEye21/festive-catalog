# PBI-10 Report - Home Dashboard

## PBI

- **ID**: PBI-10
- **Name**: Home Dashboard
- **Branch**: `feature/pbi-10-dashboard`

## Objective

Deliver a senior-friendly dashboard for quick business visibility with financial summary, stock health, and payment breakdown (buying + selling) while keeping quick actions visible from first load.

## Implementation Summary

- Replaced the Home placeholder with a real dashboard in `src/screens/HomeScreen.tsx`.
- Added always-visible quick actions in header:
  - Add Stock
  - New Sale
  - Update Prices
- Added financial KPI cards:
  - Total revenue
  - Total cost
  - Gross profit
  - Loss
- Added stock summary card:
  - catalog items
  - current packs
  - low-stock count (threshold `<= 5`)
  - out-of-stock count (`<= 0`)
- Added payment breakdown with simple percentage bars:
  - selling split from invoices (UPI/CASH)
  - buying split from stock entries (UPI/CASH)
- Added item-level stock alerts list (low/out-of-stock).
- Excluded "Today" card as requested.

## Decisions and Rationale

1. **Use simple 1D bars instead of pie charts**
   - Better readability for senior users and no extra chart dependency.
2. **Keep quick actions in header**
   - Reduces taps for common daily actions.
3. **Use line-level cost snapshots for dashboard cost**
   - Matches PBI-09B audit-safe approach for stable profit analytics.
4. **Treat `MIXED` separately from UPI/CASH bars**
   - Keeps UPI-vs-CASH percentages accurate and not distorted.

## Commands Executed

1. `npm run lint && npm run format:check && npm run build`
   - **Result**: failed once (`format:check`)
2. `npm run format && npm run lint && npm run format:check && npm run build`
   - **Result**: failed once (`build` TypeScript error)
3. `npm run lint && npm run format:check && npm run build`
   - **Result**: failed once (`format:check`)
4. `npm run format && npm run lint && npm run format:check && npm run build`
   - **Result**: success

## Command Failures and Resolution

- `format:check` failed due to formatting in `src/screens/HomeScreen.tsx`.
  - Fixed by running `npm run format`.
- `build` failed due to unsupported `asChild` prop on project `Button`.
  - Fixed by rendering `Link` with `buttonVariants(...)` styles.
- `format:check` failed again after quick-action fix in `HomeScreen`.
  - Fixed by running `npm run format` and rerunning full QA.

## Files Changed

- `src/screens/HomeScreen.tsx`
- `project-docs/prs/PBI-10-local-pr.md`
- `project-docs/pbi-reports/PBI-10.md`

## UAT Status

`UAT PASSED`

## User Testing Gate

Mandatory UAT completed.

Client verdict: `passed`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 14
- Major requirement pivots/refinements: 6
- UI polish iterations: 12
- UAT cycle count: 1
- Final UAT verdict: `passed`
