# PBI-F1-01 Report - Bottom Nav Reorder + More Menu

## PBI

- **ID**: F1-01
- **Name**: Bottom nav reorder + More menu + Orders placeholder
- **Branch**: `pbi/F1-01-nav-reorder` → `feature/nav-overhaul`

## Objective

Restructure the bottom navigation from `Home | Stock | New Sale | Prices | Catalog` to `Home | Orders | + Sale | Stock | More`, optimizing for the selling phase (75%+ of usage). Move infrequently used screens (Prices, Catalog, Invoices, Settings) behind a More screen.

## Implementation Summary

- Rewrote `navConfig.ts`: new nav order, added Orders + More entries, replaced `sidebarOnly` with `group` / `bottomNav` fields, exported `bottomNavItems` and `moreMenuPaths`.
- Updated `BottomNav.tsx`: uses `bottomNavItems` (5 items), "More" highlights when on any sub-screen (`/prices`, `/catalog`, `/invoices`, `/settings`).
- Created `MoreScreen.tsx`: 2-column grid with History (prominent full-width with emerald accent), Prices, Catalog, Settings.
- Created `OrdersScreen.tsx`: placeholder with EmptyState "Coming Soon" + ShoppingBag icon.
- Updated `App.tsx`: lazy-loaded routes for `/more` and `/orders`.
- Updated `SidebarNav.tsx`: grouped sections (Primary / Secondary / System) with border separators, "More" excluded from sidebar.

## Files Changed

- `src/components/layout/navConfig.ts`
- `src/components/layout/BottomNav.tsx`
- `src/components/layout/SidebarNav.tsx`
- `src/screens/MoreScreen.tsx` (new)
- `src/screens/OrdersScreen.tsx` (new)
- `src/App.tsx`

## UAT Status

`UAT PASSED`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycle count: 1
- Final UAT verdict: `passed`
