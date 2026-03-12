# Changelog

All notable changes to Ruchkar Udyog are documented in this file.

## [2.0.0] — 2026-03-13

### Added

- **Google Sheets Sync**: Push/pull bidirectional sync with auto-sync, sync queue, and retry logic
- **Sheets Summary Tab**: Auto-created spreadsheet with formulas for revenue, cost, profit, stock metrics
- **Header Protection**: Sheets data tab headers are protected from accidental edits
- **Smart Pull Auto-fill**: Missing fields on Sheets-added rows are auto-populated on pull
- **Invoice History**: Full invoice list screen with search, detail view, and per-invoice profit insights
- **WhatsApp Sharing**: Share invoices via WhatsApp with Indian bill template formatting
- **Delivery Charges**: Optional delivery charge field on invoices with suggestion hints
- **Price Hints**: Bidirectional cost/selling price hints on Prices and Stock screens
- **Pack Split**: Transform stock packs (e.g., 1x500gm → 2x250gm) with audit trail
- **Weight-Normalized Pricing**: Auto-fill sale price from per-kg base rate across denominations
- **ComboSelect**: Searchable dropdown (shadcn Combobox) for item selection on Sale screen
- **Soft Delete**: All models support `_deleted` flag with filtered queries across all screens
- **Duplicate Detection**: Warn when adding items with similar names/aliases
- **E2E Regression Suite**: 44 Playwright tests across 10 flows (A–J) covering full app lifecycle
- **Android Polish**: Safe area insets, hardware back button, error boundary, GPU-composited nav transitions
- **Performance**: Lazy-loaded screens, Vite manual chunks (vendor/db/ui split), lazy image loading
- **Settings Screen**: Google Cloud service account configuration for sync
- **Sync Testing Docs**: E2E sync testing checklist and documentation

### Changed

- Bundle size reduced from 635KB single chunk to largest 284KB with no warnings
- Sale screen item selector upgraded from basic dropdown to searchable ComboSelect
- Bottom nav indicator uses `translateX` transform instead of `left` positioning

### Fixed

- Split denomination visibility on Stock screen
- Seed data sync queue alignment with Sheets columns
- Invoice creation transaction scope includes syncQueue writes
- Sheets formulas use `USER_ENTERED` mode with `VALUE()` + `IFERROR()` wrappers
- Header protection uses `warningOnly` mode (owner can still edit)
- Smart pull writes auto-filled data back to same Sheets row (not sync queue)

## [1.0.0] — 2026-03-09

### Added

- **Item Catalog**: Add/edit/delete items with photo support, category grouping, fuzzy Hinglish search
- **Stock Management**: Pack-wise purchase tracking with supplier, payment method, and stock history
- **Selling Prices**: Per-item price management with margin display
- **New Sale**: Multi-line invoice creation with weight-aware stock checks and auto-price loading
- **Dashboard**: Revenue, cost, profit/loss, stock investment, sold breakdown, momentum visual
- **Dark Mode**: System-preference-aware theme toggle
- **Responsive Nav**: Bottom nav (mobile) with animated active indicator, desktop sidebar
- **Search**: Fuse.js fuzzy search across all list screens (handles Hinglish spelling variations)
- **Android APK**: Capacitor-wrapped installable APK
- **Seed Data**: Demo data script and dev tools for smoke testing
- **Code Quality**: ESLint + Prettier + Husky pre-commit hooks + conventional commits
