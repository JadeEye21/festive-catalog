# PBI-06 Local PR

## Title

`feat(pbi-06): implement item catalog management screen with fuzzy search`

## Scope

Replace catalog placeholder screen with full CRUD management for items: list, search, add, edit, and delete.

## Changes

- Replaced `src/screens/CatalogScreen.tsx` placeholder with functional catalog management UI:
  - Header with "Add Item" action
  - Fuzzy search via `SearchBar` + `useSearch`
  - Item list cards showing name, category, unit, aliases
  - Add/Edit inline form with validation
  - Delete confirmation using `ConfirmDialog`
  - Success/error/warning feedback via toast (`useToast`)
  - Empty state CTA when no items exist
- Process update:
  - Updated workflow docs to enforce mandatory UAT for all PBIs

## Acceptance Criteria Check

- [x] Catalog list renders from local DB items
- [x] Search filters by fuzzy matching (`name`, `aliases`, `category`)
- [x] Add item flow works with required fields (name, unit)
- [x] Edit item flow updates existing records
- [x] Delete item flow requires confirmation
- [x] Empty state shown when no items exist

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
