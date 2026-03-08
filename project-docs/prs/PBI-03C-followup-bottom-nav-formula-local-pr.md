# PBI-03C Follow-up Local PR

## Title

`fix(pbi-03c): align bottom-nav selector using percentage-based layout math`

## Context

User reported that after adding horizontal padding to the bottom navigation container, the active selector became visually misaligned.

## Scope

Fix bottom-nav selector alignment and document a reusable responsive layout rule to avoid future drift.

## Changes

- Updated `src/components/layout/BottomNav.tsx`:
  - Moved horizontal padding to an outer wrapper (`px-4`)
  - Kept selector math relative to an unpadded 5-column grid
  - Preserved deterministic movement formula:
    - `left = activeIndex * 20%`
    - `width = 20%` (via `w-1/5`)
- Updated `project-docs/process/engineering-workflow.md`:
  - Added a permanent responsive layout rule favoring percentage/fraction-based positioning for moving UI elements

## Expected UX Outcome

- Bottom nav keeps left/right breathing space consistent with screen header spacing.
- Active selector remains centered and aligned in each tab at all viewport widths.
- Reduced risk of future alignment regressions during responsive spacing changes.

## Code Review Checklist

- [x] Selector movement math is container-consistent
- [x] No route or behavior regressions introduced
- [x] Scope remains focused (layout + process documentation)

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes
- [x] User approved percentage-based approach and requested rule enforcement

## Merge Decision

`APPROVED`
