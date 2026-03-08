# PBI-10R2 Local PR

## Title

`feat(pbi-10r2): persist invoice price edits and reset single-row delete`

## Scope

Improve invoice line behavior by tracking manual sell-price edits and making single-row delete clear the row instead of removing it.

## Changes

- Updated `src/screens/SaleScreen.tsx`:
  - invoice line draft now tracks:
    - `autoLoadedPrice`
    - `isPriceModified`
  - item selection keeps auto-load from saved selling price and resets modified flag.
  - sell-price input changes now compare against auto-loaded value to mark/unmark `Modified`.
  - added visible `Modified` badge on sell-price section when edited.
  - delete behavior changed:
    - if only one line exists, delete resets that line to empty defaults
    - if multiple lines exist, delete removes the selected row.
  - invoice submit now passes `isPriceModified` per line.

- Updated `src/hooks/useInvoices.ts`:
  - persists `isPriceModified` on stored invoice lines.

- Updated `src/types/models.ts`:
  - added `isPriceModified?: boolean` to `InvoiceLine` and `InvoiceLineInput`.

## Acceptance Criteria Check

- [x] Sell price auto-load remains in place from Prices on item select
- [x] Manual sell-price edit marks line as modified
- [x] Modified flag persists with invoice line
- [x] Single-row delete resets values (row remains)
- [x] Multi-row delete still removes selected row

## Code Review Checklist

- [x] No stock deduction behavior changed
- [x] Modified-price state transitions are deterministic
- [x] Save payload includes modified flag for backend/audit use

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 1
- Major requirement pivots/refinements: 0
- UI polish iterations: 1
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
