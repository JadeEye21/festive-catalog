# PBI-F1-02 Report - E2E Regression Fixes + New Route Smoke Tests

## PBI

- **ID**: F1-02
- **Name**: E2E regression fixes + new route smoke tests
- **Branch**: `pbi/F1-02-e2e-regression` → `feature/nav-overhaul`

## Objective

Fix E2E test selectors broken by prior UI changes (button labels, icon-only buttons) and add smoke tests for the new screens introduced in F1-01 and F1-03 (Orders, More, Settings auth gate).

## Implementation Summary

- Fixed `setPrice` helper: button text changed from `Update` to `Save` in PricesScreen.
- Fixed Flow G (Catalog Edge Cases): Edit/Delete buttons are now icon-only with aria-labels; updated G3 to use `getByLabel(/^Edit /)` and G4 to use `getByLabel(...)`.
- Fixed Flow I (Price Validation): same `Update` → `Save` mismatch in I1 and I2 tests.
- Fixed new test J6 (Orders): used `getByRole('heading')` to avoid strict mode violation from duplicate "Orders" text in bottom nav.
- Fixed new test J7 (More screen): scoped selectors to `main > div section` with `{ exact: true }` to avoid sidebar duplicates and description substring matches.
- Added 6 new tests (J6–J11): Orders placeholder, More screen links, Settings auth gate (block, reject, accept), and Clear all data renumbered.
- Updated `playwright-e2e.mdc` rule with instructions that E2E commands must be run locally.

## Regression Fixes Summary

| Test         | Root Cause                                          | Fix                                                |
| ------------ | --------------------------------------------------- | -------------------------------------------------- |
| A3 / I1 / I2 | Prices button text changed `Update` → `Save`        | Updated `getByText` selectors                      |
| G3           | Edit buttons are icon-only (no visible text)        | Switched to `getByLabel(/^Edit /)`                 |
| G4           | Delete buttons are icon-only (no visible text)      | Switched to `getByLabel(...)`                      |
| J6           | "Orders" text in bottom nav + heading = strict mode | Scoped to `getByRole('heading')`                   |
| J7           | Sidebar + content duplicates, description substring | Scoped to `main > div section` + `{ exact: true }` |

## Files Changed

- `tests/regression.spec.ts`
- `.cursor/rules/playwright-e2e.mdc`

## UAT Status

`PENDING`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycle count: pending
- Final UAT verdict: pending
