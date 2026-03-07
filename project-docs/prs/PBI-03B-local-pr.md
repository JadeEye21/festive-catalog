# PBI-03B Local PR

## Title

`feat(pbi-03b): add bottom nav with active states and primary New Sale action`

## Scope

Implement navigation behavior layer for split PBI-03:

- Bottom navigation bar with 5 tabs
- Active tab highlighting
- Prominent New Sale center action

## Changes

- Added `src/components/layout/BottomNav.tsx`
  - Home, Stock, New Sale, Prices, Catalog tabs
  - Active state styling with route-aware `NavLink`
  - Primary New Sale button styled in green and larger than others
- Updated `src/components/layout/AppShell.tsx`
  - Includes `BottomNav`
  - Added bottom padding so content is not hidden behind fixed nav

## UX Notes

- Tap targets meet minimum touch guidance (`min-h-12`, `min-w-12`)
- New Sale action is visually prioritized for common workflow
- Nav remains simple until PBI-03C responsive desktop/sidebar split

## Code Review Checklist

- [x] Route links map to existing routes
- [x] Active state behaves through `NavLink`
- [x] Primary action emphasis applied only to New Sale
- [x] No business logic mixed into layout/nav components

## QA Checklist

- [x] `npm run lint`
- [x] `npm run format:check`
- [x] `npm run build`
- [x] Human/UAT completed (user verdict: "UAT passed")

## Merge Decision

`APPROVED`
