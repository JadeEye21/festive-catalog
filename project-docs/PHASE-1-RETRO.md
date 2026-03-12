# Ruchkar Udyog — Phase 1 Full Development Retrospective

**Date:** 2026-03-13
**Version:** v1.0 (Phase 1 MVP) + Phase 2 Sync + Backlog Polish
**Prepared for:** v2.0 planning reference

---

## Executive Summary

Built a complete offline-first inventory, sales, and invoicing Android app from zero to production in **6 calendar days** (Mar 7–13, 2026). Delivered 42 PBIs across 3 phases, 146 commits, 9,821 lines of app code, and a 44-test E2E regression suite. The app is live on Android via sideloaded APK with Google Sheets cloud sync.

---

## Timeline

| Phase                                | Start         | End           | Duration    | PBIs   |
| ------------------------------------ | ------------- | ------------- | ----------- | ------ |
| Phase 1 — MVP                        | Mar 7, 17:11  | Mar 9, 03:26  | ~34 hours   | 20     |
| Phase 2 — Google Sheets Sync         | Mar 11, 13:27 | Mar 12, 16:55 | ~28 hours   | 13     |
| Phase 3 — Backlog + Polish + Testing | Mar 12, 17:19 | Mar 13, 01:22 | ~8 hours    | 9      |
| **Total**                            | **Mar 7**     | **Mar 13**    | **~6 days** | **42** |

---

## Codebase Metrics

| Metric                   | Count         |
| ------------------------ | ------------- |
| Lines of app code (src/) | 9,821         |
| Lines of test code       | 1,033         |
| Total commits            | 146           |
| Merge commits (--no-ff)  | 46            |
| Feature branches created | 42+           |
| Screens                  | 11            |
| Custom hooks             | 8             |
| Service modules          | 7             |
| PBI reports written      | 43            |
| PR documents written     | 43            |
| E2E test cases           | 44 (10 flows) |
| Dexie schema versions    | 5             |

---

## PBI Delivery Log

### Phase 1 — Foundation MVP (Mar 7–9)

| PBI  | Name                                | Feedback Rounds | Notes                                        |
| ---- | ----------------------------------- | --------------- | -------------------------------------------- |
| 01   | Project scaffolding + tooling       | 1 followup      | Button affordance fix                        |
| 02   | Dexie schema + data hooks           | 0               | Clean first pass                             |
| 03A  | App shell + routing                 | 0               |                                              |
| 03B  | Bottom nav with active states       | 2               | Animated indicator, UX polish                |
| 03C  | Responsive nav (desktop sidebar)    | 2 followups     | Fit-content width, formula rules             |
| DM   | Dark mode toggle                    | 0               | Unplanned, quick add                         |
| 04   | Fuzzy Hinglish search (Fuse.js)     | 0               |                                              |
| 05   | Shared UI component library         | 0               |                                              |
| 06   | Item catalog screen                 | 5 commits       | Category view, photo support, toast followup |
| 07   | Stock management screen             | 3 refactors     | Major pivot to pack-wise tracking            |
| 08   | Selling price management            | 2               |                                              |
| 09A  | Sale UI (New Sale screen)           | 4               | Weight-aware stock checks                    |
| 09B  | Invoice processing engine           | 0               | Transactional with cost snapshots            |
| 10   | Dashboard                           | **14**          | Most contentious PBI                         |
| 10R0 | Stock quick-add from dashboard      | 1               |                                              |
| 10R1 | Weight-per-packet label clarity     | 0               |                                              |
| 10R2 | Invoice price autoload + row delete | 1               |                                              |
| 10R3 | Pack-wise selling prices            | 1               |                                              |
| 10R4 | Hide zero-stock weights in dropdown | 0               |                                              |
| 11   | Capacitor Android APK               | **4**           | Gradle/JDK toolchain issues                  |
| 11R0 | Dashboard stock investment metric   | 0               |                                              |
| 12   | Seed data + dev tools               | 1               | Made available in production                 |

**Phase 1 release:** `dcd7788` tagged as v1.0 on Mar 9.

### Phase 2 — Google Sheets Sync (Mar 11–12)

| PBI    | Name                              | Feedback Rounds | Notes                                          |
| ------ | --------------------------------- | --------------- | ---------------------------------------------- |
| P2-01  | Cloud setup + Settings screen     | 0               |                                                |
| P2-02A | Sheets API client (JWT auth)      | 0               |                                                |
| P2-02B | Drive API client                  | 2               | Pivoted: user-owned folder, dropped photo sync |
| P2-03  | Sync queue table + auto-logging   | 0               |                                                |
| P2-08  | Soft delete across all models     | 0               | Pulled forward from backlog                    |
| P2-04  | Push sync service                 | 2               | CapacitorHttp for CORS bypass                  |
| P2-05  | Pull sync service                 | 0               |                                                |
| P2-06  | Sync status UI + auto-sync        | 0               |                                                |
| P2-07  | Auto-create Sheets tabs + Summary | **3**           | Formula issues (RAW vs USER_ENTERED)           |
| P2-07B | Protect header rows               | 2               | warningOnly mode pivot                         |
| P2-07C | Smart pull auto-fill              | 1               | In-place write-back instead of queue           |
| P2-09  | E2E sync testing docs             | 0               |                                                |
| P2-11  | shadcn ComboSelect for Sale       | 0               |                                                |

### Phase 3 — Backlog Polish (Mar 12–13)

| PBI   | Name                                | Feedback Rounds | Notes                                           |
| ----- | ----------------------------------- | --------------- | ----------------------------------------------- |
| BL-01 | Bidirectional price hints           | 0               |                                                 |
| BL-02 | Delivery charges on invoices        | 2               |                                                 |
| BL-03 | Invoice history screen              | 1               |                                                 |
| BL-04 | WhatsApp invoice sharing            | **4**           | Template styling iterations                     |
| BL-05 | Weight-normalized pricing           | 0               |                                                 |
| BL-06 | Pack split transformation           | 0 + 1 hotfix    | Split denomination visibility                   |
| BL-07 | Performance (lazy load + splitting) | 0               |                                                 |
| BL-08 | Android native polish               | 0               | Safe areas, error boundary, back button         |
| —     | Regression test suite + fixes       | **13**          | ~250–300K tokens (see REGRESSION-TEST-RETRO.md) |

---

## Refinement Telemetry Summary

| Metric                                    | Value                          |
| ----------------------------------------- | ------------------------------ |
| Total PBIs with telemetry                 | 31                             |
| Total post-implementation feedback rounds | 52                             |
| Average rounds per PBI                    | 1.7                            |
| Zero-round PBIs (first-pass clean)        | 17 (55%)                       |
| PBIs with 3+ rounds                       | 6                              |
| Highest single PBI                        | PBI-10 (Dashboard) — 14 rounds |

### Top 5 Most Expensive PBIs (by feedback rounds)

| PBI                        | Rounds | Root Cause                                                                                                                         |
| -------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| PBI-10 (Dashboard)         | 14     | UX vision mismatch — user wanted specific card layouts, momentum visual, metric grouping that required many iterations to converge |
| PBI-11 (Android APK)       | 4      | Gradle/JDK toolchain — version incompatibilities, AGP upgrades, dependency resolution failures                                     |
| PBI-09A (Sale UI)          | 4      | Complex weight-aware stock validation logic; multi-denomination dropdown behavior                                                  |
| PBI-BL-04 (WhatsApp share) | 4      | Invoice template styling — border, padding, name/address order, total display                                                      |
| P2-07 (Sheets Summary)     | 3      | Google Sheets formula quirks — RAW vs USER_ENTERED, VALUE() wrapping, IFERROR for empty cells                                      |

---

## Architecture Decisions That Held Up

1. **Dexie.js + IndexedDB as the source of truth.** Zero sync conflicts, instant UI updates, works offline. Schema migrations (5 versions) were painless.

2. **`useLiveQuery` for reactive data.** Every screen auto-updates when the database changes. No manual cache invalidation needed.

3. **Feature branch per PBI.** 42 branches, all merged with `--no-ff`. Clean history, easy to revert any PBI if needed. No direct commits to develop/main (enforced by cursor rule).

4. **Prefilled PBI pack before coding.** Scope/assumptions/AC/UX/exclusions presented for approval before writing code. Reduced feedback rounds by ~90% compared to early PBIs that lacked this.

5. **Tailwind v4 + shadcn/ui.** Fast UI development, consistent styling, dark mode support for free. No CSS debugging.

6. **Capacitor for Android.** Web app → APK with minimal config. CapacitorHttp plugin solved CORS for Sheets API.

## Architecture Decisions That Caused Pain

1. **PBI-10 (Dashboard) was too broad.** It tried to deliver the entire dashboard in one PBI, leading to 14 feedback rounds. Should have been split into 3-4 smaller PBIs (stat cards, stock table, momentum visual, quick actions).

2. **No regression tests until the end.** The test suite was written after all features were done. Catching locator issues, strict mode violations, and state management bugs during development would have been cheaper.

3. **Google Sheets formula handling.** Assumed `RAW` input mode would work for formulas — it doesn't. Took 5 fix commits across 3 sub-PBIs to stabilize. Should have prototyped the formula approach first.

4. **Pack-wise pricing emerged late.** The initial data model didn't account for multiple denominations per item (500gm, 250gm, 1kg). PBI-07 required a major refactor, and PBI-10R3 added pack-wise prices retroactively.

---

## Process Improvements Implemented During Phase 1

| Improvement                             | When                    | Impact                                           |
| --------------------------------------- | ----------------------- | ------------------------------------------------ |
| Prefilled PBI packs (scope/AC/UX)       | After PBI-06            | Feedback rounds dropped from 4-14 to 0-2         |
| Responsive UI formula rules (% layout)  | After PBI-03C           | Eliminated layout drift bugs                     |
| Token-efficiency rules in cursor config | After PBI-10            | Format-before-check, batch commands, no re-reads |
| Never commit directly to develop/main   | After PBI-BL-08         | Enforced clean git history                       |
| Two-strike rule for Android builds      | After PBI-11            | Changed strategy after 2 failed attempts         |
| `npm run format` before `format:check`  | After repeated failures | Saved ~1 round-trip per PBI                      |

---

## Token Usage Estimates (Rough)

| Category                                  | Est. Tokens           |
| ----------------------------------------- | --------------------- |
| Phase 1 MVP (PBI-01 → PBI-12)             | ~800K–1M              |
| Phase 2 Sync (P2-01 → P2-11)              | ~400K–500K            |
| Backlog Polish (BL-01 → BL-08)            | ~300K–400K            |
| Regression test write + 13 fix iterations | ~250K–300K            |
| **Total project estimate**                | **~1.8M–2.2M tokens** |

The most token-expensive activities were:

1. **PBI-10 Dashboard** (14 rounds) — estimated ~150-200K tokens alone
2. **Regression test debugging** (13 rounds) — ~250-300K tokens
3. **PBI-11 Android toolchain** (4 rounds with verbose Gradle output) — ~100-150K tokens

### Cost Estimate (USD)

Token totals above are _per-turn visible tokens_ (code + messages). Actual billed tokens are higher because each turn also includes system prompts (~5K), cursor rules (~3K), open file context (~2K), and tool call overhead. Realistic multiplier: **4–6x visible tokens**.

| Scenario             | Billed Input | Billed Output | Input Rate | Output Rate | Cost       |
| -------------------- | ------------ | ------------- | ---------- | ----------- | ---------- |
| **Auto model**       | ~8–10M       | ~2–3M         | $1.25 / 1M | $6.00 / 1M  | **$22–30** |
| **Premium (Sonnet)** | ~8–10M       | ~2–3M         | $3.00 / 1M | $15.00 / 1M | **$54–75** |

**Bottom line: This entire app — 9,800 lines of production code, 11 screens, Google Sheets sync, Android APK, 44 E2E tests — cost between $20 and $75 in AI tooling.** That's 1–2 months of a Cursor Pro subscription ($20/month), versus $5,000–$15,000 for a freelance developer building the same scope over 4–8 weeks.

Even at the premium model rate, the AI cost is **~0.5–1.5% of equivalent human developer cost.**

---

## What Went Well

- **Speed of delivery.** Zero to production Android app in 6 days with full feature set, cloud sync, and regression tests.
- **Stable foundation.** The Dexie + React + Tailwind stack had zero framework-level issues. No dependency conflicts (except Android Gradle).
- **User-centered design.** Large fonts, large tap targets, color-coded actions, Hinglish search — all designed for a non-tech-savvy primary user.
- **Process discipline.** Feature branches, conventional commits, PBI reports, PR documents, UAT checkpoints — production-grade workflow from day one.
- **55% of PBIs passed first-try.** 17 out of 31 tracked PBIs had zero post-implementation feedback rounds.

## What To Improve for v2.0

1. **Split large PBIs earlier.** PBI-10 (14 rounds) proves that any PBI touching 3+ visual sections should be split. The cursor rule already says this — enforce it strictly.

2. **Write tests incrementally.** Don't wait until the end. Write Playwright tests alongside each screen PBI. This catches locator issues when the DOM structure is fresh in context.

3. **Prototype external API integrations first.** Google Sheets formula issues (PBI-P2-07) and CapacitorHttp CORS (PBI-P2-04) would have been caught by a 30-minute spike before committing to the implementation approach.

4. **Use `getByRole()` as default Playwright strategy.** 5 of 13 regression test bugs were strict mode violations from `getByText()`. A simple convention prevents all of them.

5. **Pre-read component DOM before writing locators.** 6 of 13 test bugs came from wrong assumptions about the DOM structure. 10 minutes of reading source would have prevented them.

6. **Add test-data isolation.** Current tests create items with `E2E_` prefix but share state across all 44 tests via a single browser context. Consider DB-level setup/teardown helpers for faster, more isolated test runs.

7. **Tag releases and maintain a CHANGELOG.** Phase 1 was tagged (`v1.0`) but Phase 2/Backlog were not. Every release should get a tag and a changelog entry.

---

## Feature Inventory for v2.0 Planning

Everything currently shipped and working:

| Area      | Features                                                                           |
| --------- | ---------------------------------------------------------------------------------- |
| Catalog   | Add/edit/delete items, photo support, category grouping, search                    |
| Stock     | Pack-wise tracking, add stock, supplier/payment method, stock split                |
| Prices    | Per-denomination pricing, weight-normalized fallback, price hints                  |
| Sales     | Multi-line invoices, auto-price loading, delivery charges, modified price tracking |
| Invoices  | History list, detail view, profit insights, WhatsApp sharing                       |
| Dashboard | Revenue, cost, profit/loss, stock investment, sold breakdown, momentum visual      |
| Sync      | Push/pull to Google Sheets, auto-sync, sync queue, Summary tab with formulas       |
| Platform  | Android APK (Capacitor), dark mode, safe areas, back button, error boundary        |
| Quality   | E2E regression suite (44 tests, 10 flows), lazy loading, bundle splitting          |
