# PBI-01 Follow-up Local PR

## Title

`fix(pbi-01): improve button click affordance for better UX clarity`

## Context

User feedback during human testing:

- Screen is visible and stable.
- Button appears present but does not feel clearly clickable.

## Scope

Improve baseline button interaction affordance in shared UI button component.

## Changes

- Updated `src/components/ui/button.tsx`:
  - Added `cursor-pointer`
  - Added quicker interaction feedback (`active:scale-[0.98]`)
  - Added subtle hover depth (`hover:shadow-sm`)
  - Increased default size from `h-8` to `h-12` for touch clarity
  - Increased default horizontal padding

## Expected UX Outcome

- Button appears clearly interactive.
- Tap/click feedback feels responsive.
- Better readability and touch confidence for non-technical users.

## Code Review Checklist

- [x] No logic changes, presentation-only update
- [x] Shared component impact considered
- [x] Matches accessibility direction (larger touch target)

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes
- [ ] Human UAT re-check pending user verdict

## Merge Decision

`PENDING USER VERDICT`
