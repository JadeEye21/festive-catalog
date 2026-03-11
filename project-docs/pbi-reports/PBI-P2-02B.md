# PBI-P2-02B Report - Drive API Client for Photo Sync

## PBI

- **ID**: PBI-P2-02B
- **Name**: Drive API client (photo upload, shareable link, download)
- **Branch**: `feature/pbi-p2-02b-drive-client`

## Objective

Build a browser-compatible Google Drive API client for uploading item photos and retrieving shareable links, supporting future photo sync between app and Sheets.

## Implementation Summary

- Extracted shared auth logic into `src/services/googleToken.ts` (JWT signing, token caching, combined scopes for Sheets + Drive).
- Refactored `sheetsClient.ts` to import from shared module.
- Created `src/services/driveClient.ts` with multipart upload, folder management, public permission, and download capabilities.
- Added `photoDriveUrl` field to `Item` interface.

## Commands Executed

1. `npm run format && npm run lint && npm run format:check && npm run build`
   - **Result**: lint failed once (unused variable), fixed, then passed.

## Command Failures and Resolution

- Lint: `blob` variable unused in `uploadPhoto` — only `mimeType` was needed. Destructured to extract only `mimeType`.

## Files Changed

- `src/services/googleToken.ts` (new)
- `src/services/driveClient.ts` (new)
- `src/services/sheetsClient.ts` (refactored to use shared auth)
- `src/types/models.ts` (added `photoDriveUrl`)
- `project-docs/prs/PBI-P2-02B-local-pr.md`
- `project-docs/pbi-reports/PBI-P2-02B.md`

## Scope Change

Drive photo sync cancelled. Service accounts on personal Google accounts have no storage quota — even uploading to a shared folder fails because the file is owned by the service account. Photos remain local-only in IndexedDB (sufficient for single-device use).

Retained deliverable: shared auth refactor (`googleToken.ts`), which is used by the Sheets client.

## UAT Status

`UAT PASSED (scope reduced)`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 2
- Major requirement pivots/refinements: 1 (Drive photo sync dropped)
- UI polish iterations: 0
- UAT cycle count: 1
- Final UAT verdict: `passed`
