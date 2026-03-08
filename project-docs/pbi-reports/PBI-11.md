# PBI-11 Report - Capacitor Android Setup and APK Workflow

## PBI

- **ID**: PBI-11
- **Name**: Capacitor Android setup and APK build flow
- **Branch**: `feature/pbi-11-capacitor-android-apk`

## Objective

Enable Android packaging for the Festive Catalog app by adding Capacitor Android platform support and documenting a repeatable local APK workflow.

## Implementation Summary

- Installed Capacitor dependencies and initialized config.
- Added `capacitor.config.ts` with:
  - app id: `com.festivecatalog.app`
  - app name: `Festive Catalog`
  - web assets dir: `dist`
- Added native Android project scaffold under `android/`.
- Added package scripts for routine Android flow:
  - `cap:sync:android`
  - `cap:open:android`
  - `android:build:debug`
- Adjusted ignore patterns:
  - `.gitignore` now tracks Android source project while ignoring volatile build/cache artifacts.
  - `.prettierignore` excludes generated Android web assets (`android/`) from format checks.

## Commands Executed

1. `git checkout -b feature/pbi-11-capacitor-android-apk && npm install @capacitor/core @capacitor/cli @capacitor/android`
   - **Result**: success
2. `npx cap init "Festive Catalog" "com.festivecatalog.app" --web-dir dist && npx cap add android && npm run build && npx cap sync android`
   - **Result**: success with Gradle sync runtime warning/error in environment
3. `npm run lint && npm run format:check && npm run build && npm run cap:sync:android`
   - **Result**: failed once (`format:check` on generated Android assets)
4. `.prettierignore` update + `npm run format && npm run lint && npm run format:check && npm run build && npm run cap:sync:android`
   - **Result**: success

## Command Failures and Resolution

- Failure 1:
  - During `npx cap add android`, Gradle sync reported:
    - `Unable to locate a Java Runtime.`
  - Resolution:
    - Android project still created and synced.
    - Client instructed to run `npx cap open android` and complete Gradle sync locally in Android Studio.
- Failure 2:
  - `format:check` failed on generated files under `android/app/src/main/assets/public`.
  - Resolution:
    - Updated `.prettierignore` to exclude `android/`.
    - Re-ran QA checks successfully.

## Files Changed

- `package.json`
- `package-lock.json`
- `capacitor.config.ts`
- `.gitignore`
- `.prettierignore`
- `android/` (Capacitor-generated Android project)
- `project-docs/prs/PBI-11-local-pr.md`
- `project-docs/pbi-reports/PBI-11.md`

## QA Status

- Lint: pass
- Format check: pass (after ignore update)
- Build: pass
- Capacitor Android sync: pass
- Android Studio Gradle sync + APK install smoke test: pending client local verification

## UAT Status

`PENDING`
