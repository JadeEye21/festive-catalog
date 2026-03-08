# PBI-10R1 Local PR

## Title

`chore(pbi-10r1): clarify stock form wording as weight per packet`

## Scope

Improve Add Stock form clarity by renaming weight wording to explicitly indicate per-packet meaning.

## Changes

- Updated `src/screens/StockScreen.tsx` copy in Add Stock form:
  - Label changed from `Weight *` to `Weight per packet *`
  - Placeholder changed from `Weight value` to `Weight per packet`
  - Validation toast changed to `Weight per packet is required.`
  - Validation toast changed to `Weight per packet must be greater than 0.`

## Acceptance Criteria Check

- [x] Add Stock form shows `Weight per packet *`
- [x] Validation/helper wording aligns with new label
- [x] No stock logic behavior changed

## Code Review Checklist

- [x] Text-only refinement scoped correctly
- [x] No schema/model logic affected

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
