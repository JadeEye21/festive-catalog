# PBI-BL-06 Report - Pack Split Transformation

## PBI

- **ID**: PBI-BL-06
- **Name**: Pack split transformation on Stock screen
- **Branch**: `feature/pbi-bl-06-stock-split`

## Objective

Allow splitting stock entries into smaller pack sizes while preserving total weight and cost accuracy, with an audit trail.

## Implementation Summary

- New SplitStockScreen at `/stock/split/:entryId` with two split modes (by weight, by number of packs)
- Partial split support: split N of total packs, remaining untouched
- Buying rate normalized per-gram and recalculated for target pack size
- Audit trail via notes field on both modified original and new entries
- Split button (scissors icon) on weight-based stock entries in StockScreen
- Confirm dialog before executing split
- Sync queue logs both update/delete of original + create of new entry

## UAT Status

`UAT PASSED`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 2 (partial split + audit trail added during pack discussion)
- UI polish iterations: 0
- UAT cycle count: 1
- Final UAT verdict: `passed`
