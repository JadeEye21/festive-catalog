# PBI-03A Local PR

## Title

`feat(pbi-03a): add app shell routing and placeholder screens`

## Scope

Implement the first part of split PBI-03:

- App shell skeleton
- Core route mapping
- Placeholder screens for all planned primary routes

## Changes

- Added app shell layout:
  - `src/components/layout/AppShell.tsx`
- Added route placeholders:
  - `src/screens/HomeScreen.tsx`
  - `src/screens/StockScreen.tsx`
  - `src/screens/PricesScreen.tsx`
  - `src/screens/SaleScreen.tsx`
  - `src/screens/CatalogScreen.tsx`
  - `src/screens/NotFoundScreen.tsx`
  - `src/screens/screenUtils.tsx`
- Wired routes in:
  - `src/App.tsx`
  - `src/main.tsx` (BrowserRouter wrapper)
- Added dependency:
  - `react-router-dom`

## Routes Added

- `/` -> Home placeholder
- `/stock` -> Stock placeholder
- `/prices` -> Prices placeholder
- `/sale` -> New Sale placeholder
- `/catalog` -> Catalog placeholder
- `/home` -> redirect to `/`
- `*` -> Not Found screen

## Code Review Checklist

- [x] Route structure aligns with planned navigation
- [x] Placeholder screens are isolated and minimal
- [x] No business logic introduced yet
- [x] Changes are compatible with upcoming PBI-03B/C work

## QA Checklist

- [x] `npm run lint`
- [x] `npm run format:check`
- [x] `npm run build`
- [x] Human/UAT completed (user verdict: "all good")

## Merge Decision

`APPROVED`
