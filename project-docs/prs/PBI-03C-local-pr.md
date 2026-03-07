# PBI-03C Local PR

## Title

`feat(pbi-03c): add responsive nav with desktop sidebar and mobile bottom bar`

## Scope

Implement responsive behavior layer for split PBI-03:

- Keep bottom navigation on mobile
- Introduce sidebar navigation on desktop
- Reuse shared nav config for consistency

## Changes

- Added shared nav config:
  - `src/components/layout/navConfig.ts`
- Added desktop sidebar nav:
  - `src/components/layout/SidebarNav.tsx`
- Updated mobile nav component to accept class overrides:
  - `src/components/layout/BottomNav.tsx`
- Updated app shell layout:
  - `src/components/layout/AppShell.tsx`
  - desktop: sidebar + main content grid
  - mobile: fixed bottom nav only

## Breakpoint Behavior

- **Mobile (< lg):**
  - Bottom nav visible
  - Sidebar hidden
- **Desktop (>= lg):**
  - Sidebar visible (sticky)
  - Bottom nav hidden

## Code Review Checklist

- [x] Nav items are single-source via shared config
- [x] Mobile and desktop navigation do not render simultaneously
- [x] Active state logic works in both nav variants
- [x] New Sale remains visually emphasized without border clutter

## QA Checklist

- [x] `npm run lint`
- [x] `npm run format:check`
- [x] `npm run build`
- [x] Human/UAT completed (user verdict: "EUREKA, nice")

## Merge Decision

`APPROVED`
