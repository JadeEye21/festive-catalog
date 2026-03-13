# HOTFIX-v2.2 Report — v2.2.1 Patch Release

## PBI

- **ID**: HOTFIX-v2.2
- **Name**: v2.2.1 Patch — Kotlin fix, native share, HD canvas, UX improvements, app icon
- **Branch**: `hotfix/v2.2`

## Objective

Fix critical app crash when sharing invoices (Kotlin version mismatch in Capacitor plugins), improve bill image quality, fix Android WebView input issues on Stock screen, and rebrand app icon.

## Root Cause Analysis

The app crash on bill sharing was caused by a Kotlin version mismatch:

- Project forced all Kotlin dependencies to v1.8.22 (later 1.9.25) via `resolutionStrategy`
- Capacitor Filesystem and Share plugins were compiled with Kotlin 2.1.0
- At runtime, the plugin's coroutine code looked for `SpillingKt` (a Kotlin internal class) that didn't exist in the old runtime
- Fix: Upgraded Kotlin to 2.1.0 in both `classpath` and `resolutionStrategy`

Root cause was diagnosed by the user via Android Studio logcat — not by the AI assistant.

## Implementation Summary

### Kotlin Upgrade

- `android/build.gradle`: Added `kotlin-gradle-plugin:2.1.0` classpath, updated `resolutionStrategy` from 1.9.25 → 2.1.0
- `android/variables.gradle`: Added `kotlinVersion = '2.1.0'`

### Native Share Restoration

- `invoiceImage.ts`: Restored Capacitor `Filesystem.writeFile` → `Share.share` flow
- Removed preview modal workaround from `InvoiceDetailScreen` and `SaleScreen`
- Canvas image gen upgraded to 3x resolution with JPEG 95% quality for sharp text

### Stock Screen UX

- Supplier name: replaced `<datalist>` (broken on Android WebView) with filtered suggestion chips
- Item selector: hidden when item pre-selected via card tap, replaced with compact display + "Change" button

### App Icon

- Navy blue R-arrow (#1E3A5F) on white background
- All 5 density buckets × 3 variants (standard, round, foreground) = 15 PNGs
- Generated via `scripts/generate-icons.py` using Pillow

## Files Changed

- `android/app/build.gradle`
- `android/build.gradle`
- `android/variables.gradle`
- `android/app/src/main/res/drawable/ic_launcher_background.xml`
- `android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml` (deleted)
- `android/app/src/main/res/mipmap-*/ic_launcher*.png` (15 files)
- `package.json`
- `src/lib/invoiceImage.ts`
- `src/screens/InvoiceDetailScreen.tsx`
- `src/screens/SaleScreen.tsx`
- `src/screens/StockScreen.tsx`
- `scripts/generate-icons.py` (new)

## UAT Status

`PENDING` (retroactive documentation — merge completed before UAT)

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 3
- Major requirement pivots/refinements: 1 (Kotlin root cause by user)
- UI polish iterations: 2 (icon color + size)
- UAT cycle count: pending
- Final UAT verdict: `pending`

## Lessons Learned

1. **Always check logcat for native crashes** — the Kotlin mismatch was invisible from the web layer. Android Studio's error logs showed the exact `NoClassDefFoundError`.
2. **`<datalist>` is unreliable on Android WebView** — it turns into a modal picker that blocks free-text input. Use custom suggestion UI instead.
3. **Follow the release process** — this hotfix was merged before UAT, PR docs, PBI report, changelog, and regression tests. Documentation is being created retroactively.
