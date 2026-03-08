# PBI-09A Local PR

## Title

`feat(pbi-09a): implement new sale UI with stock-aware validation`

## Scope

Build the New Sale screen UI only (no backend invoice processing changes) with compact, senior-friendly multi-line item capture.

## Changes

- Implemented `src/screens/SaleScreen.tsx`:
  - Customer section:
    - required: `Name`
    - optional: `Contact`, `Special request`
    - payment mode: `UPI` / `CASH`
  - Invoice line-item section:
    - required per line: `Item`, `Quantity`, `Weight` (`value + unit` where unit is `none/kg/gms`), `Selling price`
    - `Add item` button in invoice header (top-right)
    - guard: `Add item` blocked until current row has required values
    - per-row remove action
    - row compactness updated:
      - row 1: item + qty + weight(unit) in one line
      - row 2: sell price + delete button in one line
    - weight changed to non-editable dropdown sourced from existing stock pack labels
    - default selling price auto-filled from stored selling prices for selected item
    - compact multi-row layout for better on-screen density
  - Validation behavior:
    - required field checks
    - numeric validation for qty/weight/price
    - qty and selling price must be integers
    - stock-aware UI validation (requested quantity cannot exceed available stock for selected item+weight)
  - Summary:
    - grand total shown in large font at bottom-right
  - Action:
    - `Validate Invoice UI` button only (processing/save logic deferred to PBI-09B)

## Acceptance Criteria Check

- [x] Required and optional fields match approved scope
- [x] Supports multiple compact line items
- [x] `Add item` appears top-right in invoice header
- [x] Selling price defaults from stored prices
- [x] Stock validator prevents over-requested quantities
- [x] Total is visible in large font at bottom-right
- [x] No backend invoice processing added in this PBI

## Code Review Checklist

- [x] UI-only split maintained (no invoice persistence changes)
- [x] Existing data sources reused for defaults and stock checks
- [x] Screen remains mobile-first and readable

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 4
- Major requirement pivots/refinements: 2
- UI polish iterations: 4
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
