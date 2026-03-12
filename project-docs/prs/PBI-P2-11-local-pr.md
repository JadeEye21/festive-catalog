# PBI-P2-11 Local PR

## Title

`feat(pbi-p2-11): replace Sale screen item selector with searchable ComboSelect`

## Scope

Add searchable combobox for the highest-impact select (Sale item selector). Other small selects (2-4 options) left as native — better UX for those.

## Changes

- Created `src/components/ui/popover.tsx` (Radix Popover wrapper)
- Created `src/components/ui/command.tsx` (cmdk Command wrapper)
- Created `src/components/shared/ComboSelect.tsx` (reusable searchable dropdown)
- Replaced Sale screen item `<select>` with `ComboSelect`
- Installed `@radix-ui/react-popover` + `cmdk`

## Post-UAT Refinement Telemetry

- Post-implementation feedback rounds: 0
- Major requirement pivots/refinements: 1 (scoped down from all selects to item selector only)
- UI polish iterations: 0
- UAT cycles: 1
- Final UAT verdict: `passed`

## Merge Decision

`APPROVED FOR MERGE`
