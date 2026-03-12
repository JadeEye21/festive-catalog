# PBI-P2-02B Local PR

## Title

`refactor(pbi-p2-02b): extract shared auth into googleToken.ts, drop Drive photo sync`

## Scope

Extract shared JWT auth into reusable module. Drive photo sync cancelled — service accounts have no storage quota on personal Google accounts, and photos are local-only (single device).

## Changes

- Created `src/services/googleToken.ts`:
  - Extracted shared JWT signing + token caching from `sheetsClient.ts`
  - `getAccessToken()`, `invalidateTokenCache()`, `ensureCredentials()`
- Refactored `src/services/sheetsClient.ts`:
  - Now imports auth from `googleToken.ts` instead of inline implementation
- Drive client removed (service account storage quota limitation)
- `photoDriveUrl` removed from Item model
- Drive folder config removed from Settings screen

## Acceptance Criteria Check

- [x] Shared auth module works for Sheets client
- [x] Sheets API `getSheetNames()` still works after refactor
- [x] No Drive-related code or config remains
- [x] Settings screen clean (no orphan Drive folder input)

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 2 (Drive quota error -> shared folder attempt -> cancelled)
- Major requirement pivots/refinements: 1 (Drive photo sync dropped entirely)
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed` (scope reduced to auth refactor only)

## Merge Decision

`APPROVED FOR MERGE`
