# PBI-P2-02B Local PR

## Title

`feat(pbi-p2-02b): add Drive API client for photo upload/download`

## Scope

Browser-compatible Google Drive API client for uploading item photos to a dedicated folder and retrieving shareable links. Refactored shared auth into `googleToken.ts`.

## Changes

- Created `src/services/googleToken.ts`:
  - Extracted shared JWT signing + token caching from `sheetsClient.ts`
  - Combined scopes: `spreadsheets` + `drive.file`
  - `getAccessToken()`, `invalidateTokenCache()`, `ensureCredentials()`
- Refactored `src/services/sheetsClient.ts`:
  - Now imports auth from `googleToken.ts` instead of inline implementation
- Created `src/services/driveClient.ts`:
  - `uploadPhoto(itemId, photoDataUrl)` — uploads base64 image to Drive folder, returns shareable URL
  - `downloadPhoto(driveUrl)` — downloads photo from Drive URL, returns base64 data URL
  - `ensureFolder()` — auto-creates `Ruchkar Udyog Photos` folder on first upload
  - `setFilePublic()` — sets uploaded file to "anyone with link can view"
  - `invalidateFolderCache()` — clears cached folder ID
  - Rate limit retry with exponential backoff
- Added `photoDriveUrl?: string` to `Item` model

## Acceptance Criteria Check

- [x] Can upload base64 image to Drive and get shareable URL
- [x] Can download photo by Drive URL
- [x] Drive folder auto-created if missing
- [x] photoDriveUrl field added to Item type
- [x] Reuses token cache with combined scopes

## Code Review Checklist

- [x] Shared auth extracted to avoid duplication
- [x] Multipart upload follows Drive API v3 spec
- [x] File permissions set to public read
- [x] No credentials exposed in uploads

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Merge Decision

`PENDING UAT`
