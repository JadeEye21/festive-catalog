# PBI-07 Local PR

## Title

`feat(pbi-07): implement pack-wise stock workflow with purchase tracking`

## Scope

Replace stock placeholder with a pack-wise stock workflow aligned to business operations.

## Changes

- Implemented `src/screens/StockScreen.tsx`:
  - Search bar with fuzzy filtering
  - Sort options: name, low stock first
  - Stock list per item showing:
    - current pack quantity (added - sold via invoice lines)
    - aligned pack mix summary lines (example: `6 packs - 500gm`, `2 packs - 1kg`)
    - low-stock state (healthy / low / out of stock)
  - Expandable stock history per item (date, pack size, quantity, buying rate, payment mode, supplier, notes)
  - Add stock form with:
    - searchable `ItemSelector`
    - inline quick-add item from stock flow
    - pack size as `value + unit` with fixed unit options (`none`, `kg`, `gm`)
    - buying price, quantity, purchase payment mode (UPI/CASH), supplier name, notes, date
    - validation and toast feedback
- Updated stock data model:
  - `StockEntry` includes `packLabel`, `purchasePaymentMethod`, `supplierName`
  - Dexie schema version bump to include new stock entry fields/indexes

## Acceptance Criteria Check

- [x] Stock list accounts for added and sold quantities
- [x] Add stock updates list immediately via live query
- [x] Pack-wise summary is visible at item level
- [x] Buying/selling rates are not shown in stock overview cards
- [x] Low stock items are visually highlighted
- [x] ItemSelector supports inline quick-add item flow
- [x] Stock history supports expand/collapse per item
- [x] Empty state shown when no rows match/search
- [x] Form validates item selection, pack size, buying rate, quantity, payment mode, supplier
- [x] Success toast shown after adding stock

## Code Review Checklist

- [x] Business logic localized to stock screen and existing hooks
- [x] Existing hooks reused (`useStock`, `useItems`, `useSearch`)
- [x] Data model change handled with Dexie schema version update

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Merge Decision

`PENDING UAT`
