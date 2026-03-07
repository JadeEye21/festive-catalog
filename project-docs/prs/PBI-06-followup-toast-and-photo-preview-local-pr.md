# PBI-06 Follow-up Local PR

## Title

`fix(pbi-06): refine toast placement and in-app photo preview flow`

## Scope

Address post-UAT UX issues in catalog and notifications:

- Ensure notification placement matches screen size expectations.
- Fix photo "View" behavior in edit form without relying on new browser tabs.

## Changes

- Updated `src/components/shared/ToastNotification.tsx`:
  - Small/medium screens: top-center
  - Large screens (`lg+`): top-right
- Updated `src/screens/CatalogScreen.tsx`:
  - "View" photo now opens an in-app modal preview instead of `window.open`
  - Catalog row alignment refined (thumbnail grouped with item text on left)

## Acceptance Criteria Check

- [x] Toast appears top-center on small screens
- [x] Toast appears top-right on large screens
- [x] Photo preview opens in-app from edit flow
- [x] Catalog row alignment remains clean after thumbnail updates

## Code Review Checklist

- [x] No data model changes introduced
- [x] UI behavior remains consistent with dark/light themes
- [x] Existing catalog CRUD flow remains intact

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes
- [x] User UAT verdict received: `passed`

## Merge Decision

`APPROVED`
