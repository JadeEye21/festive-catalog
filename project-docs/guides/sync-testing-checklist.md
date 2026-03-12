# Google Sheets Sync — E2E Testing Checklist

## Prerequisites

- App running (`npm run dev` or APK)
- Google Cloud credentials imported in Settings
- Spreadsheet ID configured in Settings
- Sync status shows green checkmark or amber pending

---

## Test 1: Full Round-Trip (App -> Sheets -> App)

1. Clear all data in app (Home > Demo tools > Clear all data)
2. Delete all rows (except headers) from all Sheets tabs
3. Seed sample data (Home > Demo tools > Seed sample data)
4. Add one new item manually in Catalog (e.g., "Modak", category "sweet")
5. Tap sync icon
6. **Verify in Sheets**: Items tab has seeded items + Modak. StockEntries, SellingPrices, Invoices, InvoiceLines tabs have seed data.
7. Edit "Modak" name to "Ukadiche Modak" in Sheets (update `updatedAt` to current ISO timestamp)
8. Tap sync icon
9. **Verify in app**: Catalog shows "Ukadiche Modak"

**Expected**: Data flows both directions without duplication.

---

## Test 2: Soft Delete Round-Trip

1. Delete an item in the app (e.g., delete "Ukadiche Modak" from Catalog)
2. Tap sync
3. **Verify in Sheets**: Item row shows `_deleted = true`, `deletedAt` filled
4. **Verify in app**: Item not visible in Catalog, Stock, Prices, Sale screens

**Expected**: Soft delete syncs to Sheets correctly.

---

## Test 3: Add Item via Sheets (Smart Pull)

1. In Sheets Items tab, add a new row with ONLY:
   - name: `Puran Poli`
   - category: `sweet`
   - Leave id, aliases, unit, timestamps blank
2. Tap sync
3. **Verify in Sheets**: Same row now has id (UUID), aliases, unit ("flexible"), timestamps filled
4. **Verify in app**: "Puran Poli" appears in Catalog
5. Tap sync again
6. **Verify**: No duplicate rows, no changes — idempotent

**Expected**: Smart auto-fill works, no duplicates, no loop.

---

## Test 4: Conflict Resolution (Last-Write-Wins)

1. Edit an item name in the app (e.g., change "Chakli" to "Bhajani Chakli")
2. Before syncing, edit the SAME item's name in Sheets to "Masala Chakli" with a NEWER `updatedAt` timestamp
3. Tap sync
4. **Verify in app**: Shows "Masala Chakli" (Sheets had newer timestamp)

**Expected**: Remote wins when remote timestamp is newer.

---

## Test 5: Local Wins When Newer

1. Edit an item in the app
2. Tap sync (pushes the change to Sheets)
3. In Sheets, edit the same item but with an OLDER `updatedAt` timestamp
4. Tap sync
5. **Verify in app**: Local edit preserved (local was newer)

**Expected**: Local wins when local timestamp is newer.

---

## Test 6: Offline Resilience

1. Disconnect wifi/network
2. Add a new item in Catalog
3. Add stock for an existing item
4. **Verify**: App works normally, sync icon shows amber/pending
5. Reconnect wifi
6. Tap sync
7. **Verify in Sheets**: New item and stock entry appear

**Expected**: Offline changes queue and sync when back online.

---

## Test 7: Auto-Sync (Background)

1. Ensure sync is configured and working
2. Add an item in Catalog
3. Wait 5 minutes without tapping sync
4. **Verify in Sheets**: Item appears (auto-synced)

**Expected**: Background auto-sync runs every 5 minutes.

---

## Test 8: Summary Tab Formulas

1. After syncing seed data + some manual additions
2. Open Summary tab in Sheets
3. **Verify these values are non-zero and correct**:
   - Total catalog items
   - Active items (not deleted)
   - Stock investment
   - Total revenue
   - Total cost (COGS)
   - Gross profit
   - UPI / Cash revenue

**Expected**: All formulas calculate correctly from data tabs.

---

## Test 9: Header Protection

1. Try to edit any cell in row 1 of any data tab
2. **Verify**: Yellow warning popup appears
3. Cancel the edit

**Expected**: Warning shown, edit can be cancelled.

---

## Test 10: Multiple Sync Cycles (No Duplication)

1. Tap sync 5 times rapidly
2. **Verify in Sheets**: No duplicate rows created
3. **Verify in app**: No duplicate items

**Expected**: Sync is idempotent across multiple rapid cycles.

---

## Edge Cases

| Scenario                            | Expected Behavior                                   |
| ----------------------------------- | --------------------------------------------------- |
| Empty spreadsheet                   | Tabs + headers + Summary auto-created on first sync |
| Credentials not configured          | Sync icon gray, disabled                            |
| Invalid credentials                 | Sync shows red error, toast notification            |
| Network timeout mid-sync            | Error state, retry on next sync                     |
| Row with completely empty cells     | Skipped during pull                                 |
| Row with only name, no other fields | Auto-filled and inserted                            |
| Row with unknown column in header   | Ignored (only known columns processed)              |

---

## Sync Architecture Reference

```
App Action -> IndexedDB -> Sync Queue (pending)
                              |
                       [Sync Trigger]
                              |
                    Push: queue -> Sheets
                    Pull: Sheets -> IndexedDB
                              |
                    Auto-fill: write back in-place
                              |
                    Queue entry -> synced
```

- Push uses `valueInputOption=RAW` (data as strings)
- Pull is header-aware (reads column positions from row 1)
- Auto-fill writes back to same row position (no queue entry)
- Summary formulas use `IFERROR(VALUE(...))` to handle RAW text
- Header rows protected with warning-only mode
