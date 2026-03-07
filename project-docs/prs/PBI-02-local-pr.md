# PBI-02 Local PR

## Title

`feat(pbi-02): implement Dexie schema and transactional data hooks`

## Scope

Implement the Phase 1 data layer foundation:

- Typed domain models
- Dexie database and indexed tables
- CRUD hooks for items, stock, pricing, and invoices
- Transactional invoice creation and invoice number generation

## Changes

- Added type models:
  - `src/types/models.ts`
- Added DB schema:
  - `src/db/database.ts`
- Added invoice utility:
  - `src/lib/invoice.ts`
- Added hooks:
  - `src/hooks/useItems.ts`
  - `src/hooks/useStock.ts`
  - `src/hooks/useSellingPrices.ts`
  - `src/hooks/useInvoices.ts`
- Added dependencies:
  - `dexie`
  - `dexie-react-hooks`

## Code Review Checklist

- [x] Data model matches project plan entities
- [x] Dexie indexes support expected queries
- [x] Invoice creation is atomic using Dexie transaction
- [x] Hooks expose clean API surface for future screens
- [x] No secret or environment-specific changes

## QA Checklist

- [x] `npm run lint`
- [x] `npm run format:check`
- [x] `npm run build`
- [ ] Human/UAT needed decision pending user

## Risks / Notes

- Stock deduction is represented through `InvoiceLine` records and computed snapshot logic in stock hook.
- Build issue from stale `@import 'shadcn/tailwind.css'` was fixed by removing unresolved import.

## Merge Decision

`PENDING USER UAT DECISION`
