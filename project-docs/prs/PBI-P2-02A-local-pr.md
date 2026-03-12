# PBI-P2-02A Local PR

## Title

`feat(pbi-p2-02a): add Sheets API client with JWT auth and rate limiting`

## Scope

Browser-compatible Google Sheets API client using `jose` for JWT signing and direct REST calls with `fetch`. Handles auth, CRUD operations, rate limiting, and token caching.

## Changes

- Installed `jose` v6.1.3 (zero-dep, browser-compatible JWT library).
- Created `src/services/sheetsClient.ts` with:
  - `getAccessToken()` — signs JWT with service account private key via `jose`, exchanges for access token, caches until expiry.
  - `readSheet(sheetName)` — reads all rows from a named tab.
  - `appendRows(sheetName, rows)` — appends rows to a tab.
  - `writeRows(sheetName, startRow, rows)` — overwrites rows at specific range.
  - `clearRange(sheetName, startRow, endRow)` — clears cell contents in range.
  - `getSheetNames()` — lists all tab names in the spreadsheet.
  - `createSheet(sheetName)` — creates a new tab (idempotent).
  - `invalidateTokenCache()` — force-clears cached token.
  - Rate limit handling: auto-retry on 429 with exponential backoff (up to 3 retries).
  - Guards: throws if credentials or spreadsheet ID are missing.

## Acceptance Criteria Check

- [x] Authenticates with stored service account credentials
- [x] Can read all rows from a named sheet tab
- [x] Can append new rows
- [x] Can overwrite specific rows by range
- [x] Can clear/delete rows
- [x] Rate limit errors (429) trigger automatic retry with backoff
- [x] Throws clear errors if credentials/spreadsheet ID missing

## Code Review Checklist

- [x] Uses browser-compatible `jose` (not Node.js-only `googleapis`)
- [x] Token cached and refreshed before expiry
- [x] All API errors surfaced with status code and response body
- [x] No credentials logged or exposed

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 1 (discovered googleapis is Node-only, pivoted to jose + REST)
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
