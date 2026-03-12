# PBI-BL-01 Local PR

## Title

`feat(pbi-bl-01): add bidirectional price hints on Prices and Stock screens`

## Scope

Show cost + margin on Prices screen, selling price hint on Stock Add form.

## Changes

- Prices screen: added `latestBuyingPriceByItemPack` memo, shows `Cost ₹X · Margin Y%` per pack row
- Stock screen: imported `useSellingPrices`, added `currentSellingPriceHint` memo, shows `Sells at ₹X` below buying price input

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 1 (expanded from sell-side only to bidirectional)
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
