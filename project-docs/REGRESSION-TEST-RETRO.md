# Regression Test Suite — Retrospective

**Date:** 2026-03-13
**Scope:** E2E Playwright regression suite for Ruchkar Udyog Phase 1
**Final result:** 44/44 tests passing across 10 flows (A–J)

---

## Token Usage Estimate

| Phase                                        | Rounds | Est. Input Tokens | Est. Output Tokens | Subtotal      |
| -------------------------------------------- | ------ | ----------------- | ------------------ | ------------- |
| Initial spec write (1032 lines, 44 tests)    | 1      | ~30K              | ~12K               | ~42K          |
| Shared-page refactor (context isolation fix) | 1      | ~12K              | ~8K                | ~20K          |
| Debugging iterations (12 rounds)             | 12     | ~140K             | ~30K               | ~170K         |
| G4 root-cause investigation (plan mode)      | 1      | ~20K              | ~5K                | ~25K          |
| **Total**                                    | **15** | **~200K**         | **~55K**           | **~250–300K** |

Conversation context grows each turn (summary ~5K + terminal output ~1–2K + file reads ~3–8K).
The G4 plan-mode investigation was the most expensive single round (~25K) due to screenshot analysis, multi-file reads, and semantic search.

---

## Iteration Log

### Round 0 — Initial Write

- Created `tests/regression.spec.ts`: 44 tests across 10 flows (A–J).
- Used standard Playwright pattern: `async ({ page }) => { ... }` per test.
- Committed as `4d2438c`.

### Round 1 — Shared Page Refactor

- **Problem:** Each `test()` gets a fresh browser context by default. IndexedDB state doesn't persist between tests, so serial flows (A1 creates item → A2 adds stock) fail.
- **Fix:** Single `let page: Page` initialized in `test.beforeAll`, closed in `test.afterAll`. All helpers changed from `(page, ...)` to `(...)` using the module-scoped variable. Added `test.describe.configure({ mode: 'serial' })`.
- **Tokens wasted:** ~20K (could have been avoided by knowing this upfront).

### Round 2 — A2: Weight Unit Mismatch

- **Problem:** `weightUnit: 'gms'` — the app's `<option>` value is `'gm'`, not `'gms'`.
- **Fix:** Changed to `'gm'` in `addStock` helper type and all callers.
- **Root cause:** Assumed unit text without checking `StockScreen.tsx` option values.

### Round 3 — A4: BottomNav `<li>` Collision

- **Problem:** `page.locator('li').nth(i)` for sale line items also matched `<li>` elements inside `BottomNav`.
- **Fix:** Scoped to `page.locator('li').filter({ has: page.locator('input[type="number"]') }).nth(i)`.
- **Root cause:** Assumed `<li>` only exists in the sale form. BottomNav uses `<li>` too.

### Round 4 — A2: Display Text Mismatch

- **Problem:** Assertion checked `500gms` but UI displays `500gm`.
- **Fix:** Updated assertion text.
- **Root cause:** Same assumption as Round 2 — unit string wasn't verified against rendered output.

### Round 5 — A6: Strict Mode on Item Name

- **Problem:** `getByText('E2E Ladoo')` resolved to 2 elements (item name appears in multiple places).
- **Fix:** Added `.first()`.

### Round 6 — D2: Split Link Inside Collapsed Section

- **Problem:** "Split" link for stock entry was inside a collapsible "Show History" section that wasn't expanded.
- **Fix:** Added click on "Show History" button before clicking "Split".
- **Root cause:** Test assumed all UI elements were immediately visible without checking the accordion/collapsible state.

### Round 7 — D2: Split Stock Button Strict Mode

- **Problem:** `getByText('Split Stock', { exact: true })` matched both `<h1>Split Stock</h1>` and `<button>Split Stock</button>`.
- **Fix:** Changed to `getByRole('button', { name: 'Split Stock' })`.

### Round 8 — F2: Select Item Toast Strict Mode

- **Problem:** `getByText('select item')` matched both the placeholder text and the toast message.
- **Fix:** Changed to `expectToast('Please select item on all rows')` for specificity.

### Round 9 — G4: Delete Dialog Strict Mode

- **Problem:** `getByText('Delete item')` matched both `<h3>` title and `<button>` label in `ConfirmDialog`.
- **Fix:** Changed to `getByRole('button', { name: 'Delete item' })` and `getByRole('button', { name: 'Keep item' })`.

### Round 10 — G4: Delete Verification Logic

- **Problem:** After adding and deleting "E2E TempItem", checking `not.toBeVisible()` was unreliable — user noted "item is getting added and deleted, thus looking same."
- **Fix:** Count-based assertion: count Delete buttons before, add item, delete item, count after, assert equal.

### Round 11 — H2: selectStockItem Timing

- **Problem:** `itemButton.click()` failed with timeout — button not yet rendered.
- **Fix:** Added `await expect(itemButton).toBeVisible({ timeout: 5_000 })` before click.
- **Outcome:** This fix alone didn't resolve H2. Led to deeper investigation in Round 12.

### Round 12 — G4: Wrong Item Deleted (Root Cause Discovery)

- **Problem:** Screenshot showed E2E Ladoo missing from item list, E2E TempItem still present. The G4 locator `locator('li, div').filter({ hasText: 'E2E TempItem' })` matched parent `<div>` elements wrapping ALL catalog items. `.getByText('Delete').first()` then clicked the first Delete button in DOM order — E2E Ladoo's (category "sweet" renders before "special").
- **Fix:** Changed `locator('li, div')` to `locator('li')`. Each `<li>` wraps exactly one item, so the filter scopes correctly.
- **Impact:** This was the most expensive bug — it took Rounds 11–12 and the plan-mode investigation (~25K tokens) to diagnose. The count-based assertion from Round 10 masked the problem by not verifying _which_ item was deleted.

### Round 13 — J3: INV- Strict Mode

- **Problem:** `getByText('INV-')` matched 5 seeded invoices (strict mode violation).
- **Fix:** Added `.first()`.

---

## Bug Categories

| Category                                                   | Count | Rounds         |
| ---------------------------------------------------------- | ----- | -------------- |
| Strict mode violations (locator matches multiple elements) | 5     | 5, 7, 8, 9, 13 |
| Wrong selector/value (didn't match app's actual DOM)       | 3     | 2, 3, 4        |
| Hidden UI state (collapsed sections, async loading)        | 2     | 6, 11          |
| Overly broad locator (parent container match)              | 1     | 12             |
| Test architecture (context isolation)                      | 1     | 1              |
| Assertion design (verified count, not identity)            | 1     | 10             |

---

## Key Lessons

1. **Strict mode is the #1 Playwright trap.** 5 of 13 bugs were strict mode violations. Default to `.first()` or `getByRole()` over `getByText()` when text could appear in multiple elements (titles, buttons, toasts).

2. **Always verify option values against source code.** Rounds 2 and 4 both came from assuming `'gms'` instead of checking the actual `<option value="gm">` in `StockScreen.tsx`. One file read would have prevented two rounds.

3. **Shared browser context is mandatory for IndexedDB-dependent serial tests.** Playwright's default context isolation wipes IndexedDB between tests. This should have been the first design decision, not a post-failure discovery.

4. **Count-based assertions can mask identity bugs.** Round 10's "count Delete buttons" assertion passed even when the wrong item was deleted (Round 12). If we had verified the deleted item's name, we'd have caught the bug 2 rounds earlier.

5. **`locator('li, div')` is dangerous.** Parent `<div>` containers match `hasText` for any descendant text. Always use the most specific element tag that wraps a single logical unit.

6. **Screenshot analysis is the fastest diagnostic for "item not found" failures.** Round 12's resolution came from reading the failure screenshot, which immediately showed E2E Ladoo was missing and E2E TempItem was present — the opposite of what the test intended.

---

## What Went Well

- The 10-flow test architecture (A–J) is comprehensive and covers the full app lifecycle.
- Serial test execution with shared page correctly models real user sessions.
- Screenshot capture at every step provides excellent debugging artifacts.
- Once all bugs were fixed, the suite ran reliably in ~1.7 minutes.

## What To Improve Next Time

- **Pre-read all component DOM structures** before writing locators. 10 minutes of reading `CatalogScreen`, `StockScreen`, `SaleScreen`, and `BottomNav` would have prevented 6 of 13 bugs.
- **Use `getByRole()` as the default locator strategy**, falling back to `getByText()` only when role-based selection isn't possible.
- **Add a linter rule or naming convention** for test data (e.g., `E2E_` prefix) to avoid collisions with seeded data.
- **Write a test-data setup helper** that creates items via direct DB calls (Dexie) instead of UI interactions, reducing test fragility and runtime for setup-only steps.
