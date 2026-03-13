# Ruchkar Udyog — v3.0 Planning Document

**Created:** 2026-03-12
**Status:** Brainstorm / Pre-scoping
**Base version:** v2.0 (released Mar 13, 2026)

---

## User Context (Mom's Business Process)

The primary user runs a festive-season (Diwali) business. Her actual workflow:

1. **Scout** — Visits 1-2 suppliers, negotiates buying prices. The negotiated price IS the final rate (no scouting vs. actual gap). She may hear prices in inconsistent units ("800 per kilo", "50 per packet").
2. **Decide pricing** — Sets selling prices based on scouted costs + desired margin.
3. **Create menu** — Currently done manually on Canva. Menu goes out to customers via WhatsApp.
4. **Take orders** — Customers call/message with orders. Currently tracked mentally or on paper.
5. **Buy stock** — Purchases items from suppliers at the negotiated rates.
6. **Sell** — Fulfills orders, creates invoices. This is 75%+ of app usage time.
7. **Review** — Post-season profit/loss check.

**Key insight:** The app currently assumes steps 1 and 5 happen together (buying price entered with stock). But Mom knows the buying price _before_ she buys stock. The entry points should be decoupled.

**User profile:** Senior, non-tech-savvy, speaks Marathi/Hindi, limited English. Prefers voice over typing. Even with perfect UX, there's a learning-curve barrier that voice commands can eliminate.

---

## Backlog Items

### 1. Bottom Nav Reorder (UX Fix)

**Current:** `Home | Stock | Prices | New Sale | Catalog`

**Problem:** Primary selling-phase action (New Sale) is buried at position 4. Setup screens (Catalog, Prices) occupy prime positions but are used only 1-2 days a year.

**Proposed:**

```
Home  |  Orders  |  + Sale  |  Stock  |  More (≡)
                     ^^^
                 center position
                 primary action
```

- Stock stays in bottom nav (frequently used during selling phase to check availability before making a sale)
- "More" opens: History (invoices, prominent top position), Prices, Catalog, Settings
- Optimized for selling phase (75%+ of usage)
- Setup screens accessible via one extra tap (acceptable given infrequent use)

**Effort:** Small
**Priority:** High — daily UX impact

---

### 2. Invoice History — Better Access (UX Fix)

**Problem:** Currently only accessible via Home screen navigation. Not intuitive.

**Solution:** Dedicated "History" slot in the bottom nav (see nav reorder above). If nav space is tight, a floating action button on Home screen works too.

**Effort:** Small
**Priority:** Medium

---

### 3. Orders Page (New Feature)

**What:** A dedicated screen for tracking customer orders with deadlines.

**Data model:**

```
Order
├── id: string
├── customerName: string
├── customerPhone: string (optional)
├── deadline: Date
├── status: "pending" | "ready" | "invoiced"
├── notes: string
└── lines: OrderLine[]

OrderLine
├── itemId: string → Item.id
├── quantity: number
├── unitPrice: number (selling price at time of order)
└── denomination: string (pack size)
```

**Key flow:** When order status → "ready", one-tap to pre-fill the New Sale screen with order items. The order-to-invoice transition should be seamless.

**Partial fulfillment:** Orders can be partially fulfilled. Mom's approach: if 7 out of 10 items are ready, she creates Invoice 1 for the 7 ready items. The remaining 3 stay in the order as "pending." When those are ready, she creates Invoice 2. The app should support this naturally — an order can spawn multiple invoices, and each invoice creation removes those line items from the order's pending list.

**Effort:** Medium (2-3 sub-PBIs)
**Priority:** High — core selling-phase workflow

---

### 4. Auto-Split During Sale (UX Rethink)

**Problem:** The current pack-split feature (1x500gm → 5x100gm) is an operations concept. Mom's mental model is "I sold 5 packets of 100gm" — she doesn't think in terms of splitting. The main blocker on split was pricing and how it gets accounted for.

**Proposed solution:** Hide the split UX entirely. When Mom sells 5x100gm Kaju Katli, the system auto-deducts from available stock:

- If 100gm packets exist, deduct directly
- If only 500gm packets exist, auto-split behind the scenes
- Inventory engine handles denomination math transparently

The explicit "Split" button becomes a hidden admin action or is removed entirely.

**Edge case — unclean split** (e.g., sell 3x100gm but only 1x250gm available): Show a warning toast ("250gm pack will be split — 50gm remainder"), but **allow the sale to proceed**. Revenue flow must never be blocked. The inventory adjusts with a remainder entry or absorbs the difference.

**FIFO stock deduction:** When a sale is made, the stock deduction engine picks the **earliest `dateAdded` batch first**. This ensures COGS (Cost of Goods Sold) uses the oldest inventory cost, which is the standard FIFO accounting method. Each batch retains its own buying rate (Specific Identification), and FIFO determines the order of deduction. This gives the most accurate profit calculation, especially when buying prices vary mid-season.

**Effort:** Medium
**Priority:** High — removes a major confusion point

---

### 5. Stock & Prices UX Simplification (UX Rethink)

**Problem:** These screens got complex due to pack-wise tracking, weight-normalized pricing, and supplier info. All essential for accurate business logic, but the UI exposes everything upfront.

**Main pain point:** Adding stock. It should be as simple as "I bought 4 packets of 500gm today." All cost/rate details should be hidden from the primary user.

**Critical business constraints:**

- **Buying price can vary during the season.** Mom buys adhoc (no inventory space), so the same item may be bought at different rates across multiple purchases. The system must track per-entry buying rates without losing history.
- **Selling price is set once** on the Prices screen, but Mom can modify it per invoice (e.g., giving a discount to a regular customer).
- **Per-denomination pricing exists** and Mom "sort of" uses it: 500gm = ₹400, 1kg = ₹750 (not a linear 2x). This is a pricing rule, not a per-invoice decision.

**Proposed directions:**

**A. Wizard-style stock entry:**
Steps for adding stock:

- "कोणती वस्तू?" (Which item?) → large item buttons
- "कोणते पॅकेट?" (Which pack?) → buy denomination buttons (skip if only one exists)
- "किती पॅकेट?" (How many?) → number pad
- "₹X प्रति पॅकेट — तेच रेट?" (Same rate?) → pre-filled from last entry, one tap to confirm OR tap to edit

Buying rate stays coupled with stock entry (required for accurate KPIs — cost basis per batch). But pre-filling from last time makes it a one-tap confirmation in most cases. Only requires manual input when the rate actually changed mid-season.

**B. Smart defaults:**

- If an item has only one pack size, skip denomination step
- Pre-fill buying rate from last entry for same item+denomination
- Pre-fill supplier from last entry

**C. Buy + Sell denomination model:**
Each item in the catalog defines:

- **Buy denomination** (1 per item): what comes from the supplier (e.g., 500gm packet, 1kg pack)
- **Sell denominations** (N per item): what can go to the customer (e.g., 100gm, 250gm, 500gm)
- **Split ratios**: auto-derived per sell denomination (buy ÷ sell)

The sell denomination is NOT fixed — it's chosen at sale time based on what the customer wants. A 1kg Chivda pack can be sold as 10x100gm OR 4x250gm OR 2x500gm.

This replaces the current ad-hoc denomination system. The catalog defines the relationship once, then:

- Stock entry uses buy denomination ("I bought 4 packets of 1kg")
- Sale screen lets Mom pick any available sell denomination ("Customer wants 4x 250gm")
- Auto-split is just the ratio math, transparent to the user
- Pricing: Mom sets one base selling price (e.g., ₹50/100gm), all other sell denominations are proportional (250gm = ₹125, 500gm = ₹250)

Examples:
| Item | Buy Pack | Sell Packs Available | Base Price | Buy Rate | Derived Prices |
|---|---|---|---|---|---|
| Chakli | 500gm | 250gm, 500gm | ₹150/250gm | ₹200/500gm | 500gm = ₹300 |
| Chivda | 1kg | 100gm, 250gm, 500gm | ₹50/100gm | ₹300/1kg | 250gm = ₹125, 500gm = ₹250 |

**D. Discount mechanism for invoicing:**
Instead of letting Mom directly edit selling prices per invoice, introduce a **discount** field:

- Base price comes from Prices screen — **one price per item**, proportional for all denominations
- During sale, Mom can apply a flat ₹ discount (e.g., "₹50 off")
- App shows computed % as visual aid (e.g., "₹50 off = 12.5% discount")
- Invoice shows: Base Price → Discount → Final Price
- This preserves pricing rules while allowing per-customer flexibility

**Pricing model simplification (v3.0):**

- v2.0: Per-denomination pricing (500gm = ₹400, 1kg = ₹750 — set separately)
- v3.0: One base price per item. All denominations are proportional. Prices screen shows one row per item, one price field. Massive UX win.

**E. "Per what?" prompt:**

- When entering a buying rate, always ask the unit (per kg, per packet, per piece)
- Show converted rate immediately: "₹800/kg = ₹200 per 250gm packet"
- Default to whatever unit was used last time for that item

**Effort:** Medium-Large (needs design spike first)
**Priority:** High — but needs brainstorming before implementation

---

### 6. Menu Generation (Automation)

**Problem:** Mom currently creates a Diwali menu on Canva manually — updating item names and prices each year.

**Options explored:**

| Direction          | Description                                                               | Feasibility                                 |
| ------------------ | ------------------------------------------------------------------------- | ------------------------------------------- |
| Excel → Canva      | Edit prices in Google Sheets, script updates Canva template               | Canva API limited for template manipulation |
| App generates menu | "Generate Menu" button produces printable/shareable menu from in-app data | Most reliable, no external dependency       |
| Canva → App        | Parse Canva PDF to seed catalog                                           | Fragile (OCR), not recommended              |

**Recommended: App generates menu.** The app already has all items + prices. Add a styled HTML → image/PDF export with a seasonal template. Can be shared via WhatsApp (sharing infra already exists from BL-04).

**Effort:** Medium
**Priority:** Medium (seasonal value — used once per year but saves hours)

---

### 8. Marathi Bilingual Text (i18n)

**What:** Marathi primary labels with English secondary in wizard-style flows and key screens.

**Example:**

```
┌──────────────────────────┐
│  कोणती वस्तू?            │  ← Marathi (large)
│  Select item             │  ← English (smaller)
│                          │
│  [काजू कतली]  [लाडू]     │
│  [बर्फी]      [चकली]     │
└──────────────────────────┘
```

**Approach:** Simple key-value i18n map (~50-60 UI strings). Not a full localization framework. Default locale is English; Marathi available via toggle in Settings (persisted). Item names remain as-is (Hinglish).

**Effort:** Small-Medium
**Priority:** Medium — directly impacts primary user's comfort

---

### 9. Notifications for Orders

**What:** Push/local notifications to remind Mom about upcoming order deadlines. E.g., "Sharma ji ka order kal tak ready hona chahiye" — triggered 1 day before deadline (configurable).

**Possible triggers:**

- Order deadline approaching (1 day before, morning of)
- Order status change (new order received, if integrated with external input)
- Overdue orders (past deadline, still pending)

**Technical:** Android local notifications via Capacitor Local Notifications plugin. No server needed — all scheduled client-side based on order deadlines.

**Effort:** Small-Medium
**Priority:** Medium — natural companion to the Orders feature (F4)
**Phase:** v4.0

---

### 10. Gemini Voice via Android AppFunctions (Moon Shot)

**What:** Enable Google Gemini to perform actions inside the app via voice commands, bypassing the UI entirely.

**Why:** Even with perfect UX, Mom won't learn to navigate the app. Voice eliminates the learning curve. "Aaj 10 packet Ladoo aaye, 200 rupaye ke" → stock added.

**Key operations to expose:**

| Voice Command                         | App Action          |
| ------------------------------------- | ------------------- |
| "10 packet Ladoo aaye, 200 rupaye"    | Add stock entry     |
| "Sharma ji ka order: 5 Kaju, 3 Barfi" | Create order        |
| "Kitna Ladoo bacha hai?"              | Query stock level   |
| "Aaj kitna bikri hua?"                | Query daily sales   |
| "Kaju ka rate kya hai?"               | Query selling price |

**Technical needs:**

- Android AppFunctions framework to expose app operations
- Fuse.js fuzzy matching to resolve spoken item names → catalog items
- Confirmation step before any write: "Adding 10x Ladoo at ₹200. Confirm?"
- Read-only queries can respond without confirmation

**Onboarding:** Mom doesn't use Gemini/Assistant currently, but user confirms teaching voice is faster than teaching GUI. Low onboarding friction expected.

**Effort:** Large (own phase — Phase 4?)
**Priority:** Game-changer — the feature that makes the app _actually used_

---

### 10. Named APK Builds (Build Config) ✅

**What:** APK output named `RuchkarUdyog-vX.Y-{buildType}.apk` instead of `app-debug.apk`.

**Status:** Done. `build.gradle` updated with `applicationVariants.all` block.

---

## Suggested Phasing

### v3.0 — UX Overhaul + Orders (Core)

- Bottom nav reorder (#1)
- Invoice history access (#2)
- Orders page (#3)
- Auto-split during sale (#4)
- Marathi bilingual text (#8)

### v3.1 — Simplification Pass

- Stock & Prices UX wizard + scouting flow (#5)

### v4.0 — Voice + Automation + Notifications

- Notifications for orders (#9)
- Gemini voice commands (#10)
- Menu generation (#6)

---

## Resolved Questions

| #   | Question                              | Answer                                                                                                |
| --- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | Which stock/prices flows feel clunky? | **Adding stock.** Should be "I bought 4 packets of 500gm today" — nothing more. Cost details hidden.  |
| 2   | Unclean split during sale?            | **Warn but allow.** Revenue flow must never be blocked.                                               |
| 3   | Does Mom use Gemini/Assistant?        | **No**, but teaching voice is faster than teaching GUI.                                               |
| 4   | Canva menu template available?        | Will be shared (PNG/PDF) when implementation starts.                                                  |
| 5   | Partial order fulfillment?            | **Yes.** Mom creates separate invoices for each batch. Two invoices for one order is natural for her. |

## Open Questions (Remaining)

None currently. All major design questions resolved. Ready for PBI scoping when v3.0 kicks off.

## Resolved Questions (Round 2)

| #   | Question                  | Answer                                                                                                                                                         |
| --- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Discount: flat ₹ or %?    | **Flat ₹ off.** Show calculated % as visual aid.                                                                                                               |
| 2   | Auto-split pricing?       | **Proportional.** 500gm → 5x100gm keeps total selling price the same. Mom doesn't charge more for smaller packs (though ideally she should).                   |
| 2b  | Per-denomination pricing? | **Mostly one price.** Pricing screen will have one selling price per item (per sell denomination). Proportional math handles the rest. Huge UX simplification. |

## Resolved Questions (Round 3)

| #   | Question                                          | Answer                                                                                                                                                                                                                                                                                                |
| --- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Old stock entries keep original buying rate?      | **Yes.** Buying price must stay coupled with stock entry for accurate KPI cost basis. Each batch retains its own rate.                                                                                                                                                                                |
| 2   | Base price denomination — what does Mom think in? | **Varies by item.** Mom thinks in her **buy denomination** (what supplier sells). Sell denomination is chosen at sale time — NOT fixed. A 1kg Chivda pack can sell as 10x100gm OR 4x250gm depending on what the customer wants. Catalog captures: 1 buy denomination + N possible sell denominations. |
| 2b  | Wizard for pricing too?                           | **Yes.** Simple questions, direct answers. The wizard figures out the rest.                                                                                                                                                                                                                           |
