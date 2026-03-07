# PBI-07 Local PR

## Title

`feat(pbi-07): implement stock management screen with history and low-stock cues`

## Scope

Replace stock placeholder with a complete stock workflow: searchable stock list, add stock form, low-stock highlighting, and expandable per-item stock history.

## Changes

- Implemented `src/screens/StockScreen.tsx`:
  - Search bar with fuzzy filtering
  - Sort options: name, low stock first, stock value high first
  - Stock list per item showing:
    - current quantity (added - sold via invoice lines)
    - weighted average buying rate
    - total stock value
    - low-stock state (healthy / low / out of stock)
  - Expandable stock history per item (date, quantity, rate, notes)
  - Add stock form with:
    - searchable `ItemSelector`
    - inline quick-add item from stock flow
    - buying rate, quantity, notes, date
    - validation and toast feedback

## Acceptance Criteria Check

- [x] Stock list accounts for added and sold quantities
- [x] Add stock updates list immediately via live query
- [x] Weighted average buying rate is calculated correctly
- [x] Low stock items are visually highlighted
- [x] ItemSelector supports inline quick-add item flow
- [x] Stock history supports expand/collapse per item
- [x] Empty state shown when no rows match/search
- [x] Form validates item selection, buying rate, and quantity
- [x] Success toast shown after adding stock

## Code Review Checklist

- [x] Business logic localized to stock screen and existing hooks
- [x] Existing hooks reused (`useStock`, `useItems`, `useSearch`)
- [x] No schema migration required

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Merge Decision

`PENDING UAT`
