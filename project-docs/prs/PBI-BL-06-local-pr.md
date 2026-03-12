# PBI-BL-06 Local PR — Pack Split Transformation

## Summary

- New `/stock/split/:entryId` screen with split-by-weight and split-by-packs modes
- Partial split: user chooses how many packs to split, rest unchanged
- Preview section shows before/after with buying rate recalculation
- Validation: uneven splits blocked (no fractional packs)
- Audit trail in notes field on both original and new entries
- Split button on weight-based stock entries (scissors icon)

## Files Changed

| File                               | Change                                            |
| ---------------------------------- | ------------------------------------------------- |
| `src/screens/SplitStockScreen.tsx` | New — split page with dual mode, preview, confirm |
| `src/hooks/useStock.ts`            | Added `splitStockEntry` function with transaction |
| `src/screens/StockScreen.tsx`      | Added Split button on weight-based entries        |
| `src/App.tsx`                      | Added `/stock/split/:entryId` route               |

## Test Plan

- [x] Split button visible on weight-based entries only
- [x] Split page shows current stock info
- [x] Split by weight mode works (e.g., 500gm -> 100gm packs)
- [x] Split by packs mode works (e.g., 2x500gm -> 10 packs)
- [x] Uneven splits show warning, button disabled
- [x] Partial split preserves remaining original packs
- [x] Full split soft-deletes original entry
- [x] Buying rate normalized correctly per-gram
- [x] Notes field contains split audit trail
- [x] Redirect to stock screen after split

## UAT Verdict

`PASSED`
