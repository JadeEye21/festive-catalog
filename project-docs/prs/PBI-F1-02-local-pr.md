# PBI-F1-02 Local PR

## Title

`fix(F1-02): E2E regression fixes + new route smoke tests`

## Scope

Fix stale E2E test selectors broken by prior UI changes and add smoke tests for new screens (Orders, More, Settings auth gate) introduced in F1-01/F1-03.

## Changes

- Updated `tests/regression.spec.ts`:
  - `setPrice` helper: `'Update'` → `'Save'` (Prices button text changed)
  - G3: `getByText('Edit')` → `getByLabel(/^Edit /)` (icon-only buttons)
  - G4: `getByText('Delete')` / `has-text("Delete")` → `getByLabel(...)` (icon-only buttons)
  - I1/I2: `getByText('Update')` → `getByText('Save')` (same Prices fix)
  - J6: `getByText('Orders')` → `getByRole('heading', { name: 'Orders' })` (avoid strict mode)
  - J7: scoped to `main > div section` + `{ exact: true }` (avoid sidebar + substring matches)
  - Added tests J6–J11 (Orders placeholder, More screen links, Settings auth gate x3, Clear data)
- Updated `.cursor/rules/playwright-e2e.mdc` with local-execution instructions

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
