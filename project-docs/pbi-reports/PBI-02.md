# PBI-02 Report: Dexie Schema and CRUD Hooks

## Status

`APPROVED`

## Summary

Implemented the complete local data foundation for the app using Dexie and typed hooks:

- Domain models for all planned entities
- Indexed Dexie tables
- Hook APIs for item/stock/pricing/invoice operations
- Transactional invoice creation with generated invoice numbers

## Decisions and Rationale

1. **Centralized schema in `src/db/database.ts`** for predictable migration and table ownership.
2. **Strongly typed models in `src/types/models.ts`** to avoid data-shape drift across hooks/screens.
3. **Stock deduction represented via invoice lines** to keep inventory derivation deterministic.
4. **Invoice number generation based on year sequence** to match `INV-YYYY-NNN` requirement.
5. **Transaction around invoice creation** so invoice header and lines are committed atomically.

## Commands Executed

1. `git checkout develop`
2. `git checkout -b feature/pbi-02-database-schema`
3. `npm install dexie dexie-react-hooks` (user-assisted install confirmation)
4. `npm run lint`
5. `npm run format:check`
6. `npm run build`
7. `npm run format`
8. `npm run lint`
9. `npm run format:check`
10. `npm run build`
11. User UAT verdict: `all good`

## Command Failures and Resolutions

- `npm run format:check` failed once due unformatted new files -> fixed with `npm run format`.
- `npm run build` failed once due unresolved CSS import `shadcn/tailwind.css` -> removed unresolved import.

## Files Changed

- `package.json`
- `package-lock.json`
- `src/index.css`
- `src/types/models.ts`
- `src/db/database.ts`
- `src/lib/invoice.ts`
- `src/hooks/useItems.ts`
- `src/hooks/useStock.ts`
- `src/hooks/useSellingPrices.ts`
- `src/hooks/useInvoices.ts`
- `project-docs/prs/PBI-02-local-pr.md`
- `project-docs/pbi-reports/PBI-02.md`

## QA Signoff

- [x] Lint pass
- [x] Format check pass
- [x] Build pass
- [x] Acceptance criteria coverage for PBI-02 data-layer scope

Result: `PASS`

## User Testing Gate

User completed UAT and approved with verdict: `all good`.

## Merge Status

`NOT MERGED`
