# PBI-04 Local PR

## Title

`feat(pbi-04): add reusable Fuse.js fuzzy search service and debounced hook`

## Scope

Implement a reusable fuzzy Hinglish search layer for item-like entities, to be used by upcoming list screens and shared components.

## Changes

- Added `src/services/searchService.ts`:
  - Fuse.js configured with keys: `name`, `aliases`, `category`
  - `threshold: 0.4`
  - `includeScore: true` for relevance ranking
  - `minMatchCharLength: 2`
  - Returns all items for empty or 1-character query
- Added `src/hooks/useDebouncedValue.ts`:
  - Generic reusable debounce hook (default 300ms)
- Added `src/hooks/useSearch.ts`:
  - Reusable hook consuming `searchItems`
  - Debounces query before search
  - Returns ranked results and query metadata

## Hinglish Search Cases (Documented)

- `dupatta` should match variants like `dupata`, `duppata`, `duppatta`
- `chunri` should match variants like `chunni`, `chunari`
- Partial query `dup` should return `Dupatta`-family items

## Code Review Checklist

- [x] Search service isolated and reusable
- [x] Hook design generic for future screens
- [x] Debounce implementation is simple and deterministic
- [x] No screen-specific coupling introduced

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Merge Decision

`PENDING UAT`
