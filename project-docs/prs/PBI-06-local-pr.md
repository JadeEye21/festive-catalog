# PBI-06 Local PR

## Title

`feat(pbi-06): implement item catalog management screen with fuzzy search`

## Scope

Replace catalog placeholder screen with full CRUD management for items: list, search, add, edit, and delete.

## Changes

- Replaced `src/screens/CatalogScreen.tsx` placeholder with functional catalog management UI:
  - Header with "Add Item" action
  - Fuzzy search via `SearchBar` + `useSearch`
  - Category-wise quick-glance sections with item counts
  - Item cards showing name + thumbnail photo
  - Row layout refined so thumbnail aligns with name/category block (no centered "sore thumb" control)
  - Add/Edit inline form with required category dropdown + optional photo upload (no alias/unit input)
  - Refined photo control UX with clear actions: Upload/Update, View, Remove
  - Delete confirmation using `ConfirmDialog`
  - Success/error/warning feedback via toast (`useToast`)
  - Empty state CTA when no items exist
- Added `src/lib/searchAliases.ts`:
  - Auto-generates spelling variants for search (normalization + phonetic substitutions)
- Updated `src/hooks/useItems.ts`:
  - Auto-generates and persists aliases from item name on add/update
  - Stores optional item photo data URL
- Process update:
  - Updated workflow docs to enforce mandatory UAT for all PBIs
  - Added mobile "Excel-like catalog" behavior to backlog plan

## Acceptance Criteria Check

- [x] Catalog list renders from local DB items
- [x] Search filters by fuzzy matching (`name`, `aliases`, `category`)
- [x] Add item flow works with required item name + required category
- [x] Edit item flow updates existing records
- [x] Delete item flow requires confirmation
- [x] Empty state shown when no items exist
- [x] Categories are selected from dropdown (`sweet`, `savoury`, `dry fruits`, `special`)
- [x] Optional photo upload works for quick visual identification

## Code Review Checklist

- [x] Screen uses shared reusable components instead of duplicating UI
- [x] Data operations routed through `useItems` hook only
- [x] Validation and destructive actions provide user feedback

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Merge Decision

`PENDING UAT`
