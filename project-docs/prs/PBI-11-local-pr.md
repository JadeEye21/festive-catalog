# PBI-11 Local PR

## Title

`build(pbi-11): add Capacitor Android platform and APK workflow scripts`

## Scope

Set up Capacitor Android packaging for the existing web app, including native Android project scaffolding, app config, and repeatable sync/build scripts.

## Changes

- Installed Capacitor dependencies:
  - `@capacitor/core`
  - `@capacitor/cli`
  - `@capacitor/android`
- Initialized Capacitor app config:
  - `capacitor.config.ts`
  - `appId: com.festivecatalog.app`
  - `appName: Festive Catalog`
  - `webDir: dist`
- Added Android platform project:
  - `android/` directory scaffolded via Capacitor
- Added workflow scripts in `package.json`:
  - `cap:sync:android`
  - `cap:open:android`
  - `android:build:debug`
- Updated ignore rules:
  - track Android project sources in git
  - ignore Android build/cache artifacts only
  - ignore generated Capacitor Android web assets from Prettier checks

## Acceptance Criteria Check

- [x] Capacitor config exists and is valid
- [x] Android platform added in repository
- [x] Sync flow works (`npm run cap:sync:android`)
- [x] App web build passes before sync
- [x] APK build/install validated on host (client-verified)

## Code Review Checklist

- [x] App id/name/webDir are set for Android packaging
- [x] Android sources are tracked while volatile artifacts remain ignored
- [x] Repeatable scripts are available for sync/open/build flow

## QA Checklist

- [x] Lint passes
- [x] Format check passes (failed once before ignore update)
- [x] Build passes
- [x] Capacitor sync passes
- [x] Android Studio Gradle sync + debug APK generation (client-verified)

## Command Failure Note

- `npx cap add android` surfaced a Gradle sync runtime error in this environment:
  - `Unable to locate a Java Runtime.`
- Capacitor still completed Android project creation and sync.
- Client action requested:
  - run `npx cap open android`
  - allow Android Studio to complete Gradle sync/build locally

## UAT Test Cases (Client)

1. Run `npm run cap:sync:android`.
2. Run `npm run cap:open:android`.
3. In Android Studio, wait for Gradle sync to complete without blocking errors.
4. Build debug APK from Android Studio (or run `npm run android:build:debug`).
5. Install APK on device/emulator and open app.
6. Smoke check routes: Home, Stock, Prices, New Sale, Catalog.

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 4
- Major requirement pivots/refinements: 1 (dependency version downgrade discovered by client via Gemini)
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Post-UAT Findings (queued separately)

- Bug: Dashboard "Total Cost" only reflects COGS from invoices; unsold stock investment is invisible. Queued as refinement PBI.
- Backlog: Show buying price hint as placeholder on Selling Prices screen.

## Merge Decision

`APPROVED FOR MERGE`
