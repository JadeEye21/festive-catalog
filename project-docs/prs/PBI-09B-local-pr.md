# PBI-09B Local PR

## Title

`feat(pbi-09b): implement invoice processing with weight-aware stock deduction`

## Scope

Implement backend/processing behavior for invoice creation from New Sale UI, including audit-safe snapshots and success-state clearing.

## Changes

- Updated invoice data model and storage:
  - `Invoice` now stores `specialRequest`
  - `InvoiceLine` now stores:
    - `weightLabel`
    - `unitBuyingCostAtSale`
    - `totalCostAtSale`
    - `costMethod` (`WEIGHTED_AVG`)
- Updated Dexie schema (`version(3)`) for new invoice/invoice-line fields and indexes.
- Enhanced `useInvoices.createInvoice`:
  - validates customer + lines + integer quantity/price
  - validates stock availability by `item + weight`
  - computes weighted average buying cost snapshot per `item + weight`
  - persists invoice + lines transactionally
  - invoice save succeeds only when stock check passes
- Wired `SaleScreen` to real processing:
  - uses `createInvoice` with confirmation dialog
  - passes `specialRequest`, `weightLabel`, quantity, and sold price per line
  - clears invoice form after successful invoice generation
  - keeps `Validate` action for pre-check
  - shows invoice number on success toast
- Updated line-level availability in UI to reflect sold quantities by `item + weight`.

## Acceptance Criteria Check

- [x] Invoice persists with user-entered sale details for audit
- [x] Sold price is stored per line
- [x] Buying cost snapshot is stored per line for stable profit analytics
- [x] Stock check and deduction semantics are weight-aware and only apply on success
- [x] Invoice form clears after successful generation
- [x] Confirmation gate before final invoice save

## Code Review Checklist

- [x] Transaction boundaries are explicit and safe
- [x] Stock validation logic is deterministic and weight-aware
- [x] Processing logic separated from UI concerns

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 1
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
