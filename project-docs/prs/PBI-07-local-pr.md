# PBI-07 Local PR

## Title

`feat(pbi-07): implement pack-wise stock workflow with purchase tracking`

## Scope

Replace stock placeholder with a pack-wise stock workflow aligned to business operations.

## Changes

- Implemented `src/screens/StockScreen.tsx`:
  - Search bar with fuzzy filtering
  - Sort options: name, low stock first
  - Search + sort controls share one row on small screens for compact layout
  - Stock list per item showing:
    - aligned `Weight` breakdown in dedicated right panel space
    - quantity/weight column header removed to reduce visual noise
    - max 3 rows visible by default with `View more` / `View less`
    - singular/plural wording fix (`1 pack`, `2 packs`)
    - low/out stock remains indicated by yellow/red card coloring
    - item image placement updated:
      - small screens: image and quantity/weight rows are parallel in same row (separate columns)
      - larger screens: image in middle column between item name and quantity/weight rows
    - final responsive placement of `Show History`:
      - small screens: name row right-side slot
      - wide screens: left info block under name/category
  - Expandable stock history per item (date, pack size, quantity, buying rate, payment mode, supplier, notes)
  - Add stock form with:
    - searchable `ItemSelector`
    - inline quick-add item from stock flow
    - `Weight` as `value + unit` with fixed unit options (`none`, `kg`, `gm`)
    - quick weight suggestions from previous entries of selected item
    - supplier suggestions from prior supplier names
    - previous buying price hint from latest entry of selected item
    - dark-theme friendly supplier autofill styling
    - buying price, quantity, purchase payment mode (UPI/CASH), supplier name, notes, date
    - validation and toast feedback
  - Stock page header on small screens:
    - keeps `Add Stock` action in the same header row
    - truncates subtitle with ellipsis to preserve space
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
