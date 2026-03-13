# PBI-F1-01 Local PR

## Title

`feat(F1-01): bottom nav reorder + More menu + Orders placeholder`

## Scope

Reorder bottom nav to `Home | Orders | + Sale | Stock | More`. Add MoreScreen (grid: History, Prices, Catalog, Settings) and OrdersScreen (Coming Soon placeholder). Update sidebar with grouped sections. Remove sidebarOnly flag in favor of group-based nav config.

## Changes

- Rewrote `src/components/layout/navConfig.ts` — new order, group/bottomNav fields, exported helpers
- Updated `src/components/layout/BottomNav.tsx` — 5 bottom-nav items, More active-detection
- Updated `src/components/layout/SidebarNav.tsx` — grouped sections (Primary / Secondary / System)
- Created `src/screens/MoreScreen.tsx` — grid of navigation cards
- Created `src/screens/OrdersScreen.tsx` — placeholder with EmptyState
- Updated `src/App.tsx` — lazy routes for `/more` and `/orders`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
