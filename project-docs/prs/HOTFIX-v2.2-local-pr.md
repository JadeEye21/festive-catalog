# HOTFIX-v2.2 Local PR

## Title

`fix(v2.2.1): Kotlin 2.1.0 + native share restore + HD canvas + UX fixes + app icon`

## Scope

Patch release addressing Capacitor plugin crashes (Kotlin version mismatch), bill image quality, Stock screen UX issues, and app icon rebrand.

## Changes

### Android / Build

- Upgraded Kotlin to 2.1.0 in `build.gradle` (classpath + resolutionStrategy) and `variables.gradle` — fixes `NoClassDefFoundError` for `SpillingKt` in Capacitor Filesystem/Share plugins
- Version bumped to v2.2.1 (versionCode 5)

### Bill Sharing (invoiceImage.ts)

- Restored native Capacitor share flow: `Filesystem.writeFile` → `Filesystem.getUri` → `Share.share`
- Web Share API as fallback, download as last resort
- Removed preview modal workaround from `InvoiceDetailScreen` and `SaleScreen`
- Canvas image generation upgraded to 3x resolution (`ctx.scale(3,3)`) with JPEG 95% quality

### Stock Screen UX

- Replaced `<datalist>` on supplier name field with filtered suggestion chips (Android WebView hijacks datalist into selection-only picker)
- When item is pre-selected via card tap, `ItemSelector` list is hidden and replaced with compact green bar showing selected item + "Change" button

### App Icon

- New navy blue (#1E3A5F) R-arrow icon on white background
- Generated all 5 Android density buckets (mdpi through xxxhdpi)
- Standard icons, round icons, and adaptive icon foregrounds
- Removed old Android robot vector foreground

## Files Changed

- `android/app/build.gradle` — versionCode/versionName bump
- `android/build.gradle` — Kotlin plugin 2.1.0, resolution strategy
- `android/variables.gradle` — kotlinVersion variable
- `android/app/src/main/res/drawable/ic_launcher_background.xml` — white solid
- `android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml` — deleted
- `android/app/src/main/res/mipmap-*/ic_launcher*.png` — 15 new PNGs
- `package.json` — version 2.2.1
- `src/lib/invoiceImage.ts` — 3x canvas + Capacitor share restore
- `src/screens/InvoiceDetailScreen.tsx` — native share, removed modal
- `src/screens/SaleScreen.tsx` — native share, removed modal
- `src/screens/StockScreen.tsx` — supplier chips + conditional ItemSelector
- `scripts/generate-icons.py` — icon generation script (new)

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 3 (icon color, logo size, supplier input)
- Major requirement pivots/refinements: 1 (Kotlin root cause discovered by user via Android Studio)
- UI polish iterations: 2 (icon color emerald → navy, logo size increase)
- UAT cycles: pending
- Final UAT verdict: `pending`

## Merge Decision

`MERGED` (retroactive documentation — merges completed before docs)
