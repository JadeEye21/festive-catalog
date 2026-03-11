# PBI-P2-01 Local PR

## Title

`feat(pbi-p2-01): add Google Cloud service account config and Settings screen`

## Scope

Set up credential storage for Google Sheets/Drive sync using a service account. Add a Settings screen for importing JSON key and configuring spreadsheet ID.

## Changes

- Created `src/services/googleAuth.ts`:
  - `saveCredentials()`, `loadCredentials()`, `clearCredentials()`, `hasCredentials()`
  - `saveSpreadsheetId()`, `loadSpreadsheetId()`, `clearSpreadsheetId()`
  - `getSyncConfig()` — returns combined config state
  - Credentials stored in `localStorage` (persists across sessions)
  - Auto-extracts spreadsheet ID from full Google Sheets URL
- Created `src/screens/SettingsScreen.tsx`:
  - Sync status card (Configured/Not configured with service account email)
  - File import for JSON key with validation
  - Spreadsheet ID/URL input with save
  - Danger zone: clear all sync config
- Wired Settings route (`/settings`) in `App.tsx`
- Added gear icon link to app header in `AppShell.tsx`
- Created setup guide: `project-docs/guides/google-sheets-setup.md`

## Acceptance Criteria Check

- [x] Auth utility can load/save/clear credentials
- [x] Config persists across app restarts (localStorage)
- [x] Settings screen allows JSON key import
- [x] Spreadsheet ID extracted from URL automatically
- [x] Status indicator shows configured/not configured
- [x] Setup guide is clear and complete

## Code Review Checklist

- [x] No credentials committed to repo
- [x] Validation checks for required fields in JSON key
- [x] Settings accessible from header gear icon
- [x] Senior-friendly UI (large inputs, clear labels)

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 0
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
