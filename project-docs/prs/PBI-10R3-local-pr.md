# PBI-10R3 Local PR

## Title

`feat(pbi-10r3): support pack-wise selling prices with grouped item cards`

## Scope

Support selling prices by `item + pack` while keeping all pack prices for the same item inside one single price card and loading invoice price by selected pack.

## Changes

- Updated selling price model and DB indexing:
  - added optional `packLabel` on selling prices
  - added Dexie schema version `5` with compound index:
    - `[itemId+packLabel+effectiveFrom]`
- Updated `useSellingPrices`:
  - pack label normalization helper
  - latest price map by `item + pack`
  - fallback lookup flow (exact pack -> item default)
  - save APIs accept optional `packLabel`
- Updated `PricesScreen`:
  - grouped all pack prices under one item card
  - each pack row has independent input and update action
  - preserves search/filter/sort behavior
- Updated `SaleScreen`:
  - invoice price auto-load now uses selected `item + weight`
  - fallback to item-level default, else `0`
  - changing weight re-evaluates auto-loaded price and resets modified flag

## Acceptance Criteria Check

- [x] Same item supports different selling prices per pack
- [x] Prices screen shows same-item packs in one card
- [x] Invoice auto-load uses selected pack price
- [x] Fallback order works: pack -> default -> 0
- [x] Existing modified-price indicator remains compatible

## Code Review Checklist

- [x] Pack normalization is consistent across save/load paths
- [x] Price grouping stays compact and senior-friendly
- [x] Invoice behavior remains deterministic with fallback logic

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 1
- Major requirement pivots/refinements: 1
- UI polish iterations: 1
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
