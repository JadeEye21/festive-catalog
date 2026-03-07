# PBI-03C Follow-up Report: Bottom Nav Formula Alignment

## Status

`APPROVED`

## Trigger

Client feedback identified a recurring misalignment issue when container padding changed around the mobile bottom navigation selector.

## Implementation Summary

Updated bottom navigation layout so spacing and selector positioning remain mathematically aligned:

- Outer container now owns horizontal spacing.
- Inner grid remains the positioning reference for selector movement.
- Selector movement uses percentage-based formula (`left = activeIndex * 20%`).

Also updated process guidance to standardize this approach for future responsive moving UI work.

## Decisions and Rationale

1. **Use percentage-based positioning for moving selectors** to keep behavior stable across viewport sizes.
2. **Separate spacing container from motion container** so padding changes do not break selector alignment math.
3. **Document rule in engineering workflow** to prevent repeated regressions in future PBIs.

## Commands Executed

1. `git checkout -b feature/layout-formula-rules`
2. Code/document edits via patch tool
3. `npm run lint`
4. `npm run format:check`
5. `npm run build`

## Files Changed

- `src/components/layout/BottomNav.tsx`
- `project-docs/process/engineering-workflow.md`
- `project-docs/prs/PBI-03C-followup-bottom-nav-formula-local-pr.md`
- `project-docs/pbi-reports/PBI-03C-followup-bottom-nav-formula.md`

## QA Signoff

- [x] Lint pass
- [x] Format check pass
- [x] Build pass

Result: `PASS`

## User Testing Gate

Client explicitly approved formula-first approach and asked to make it a permanent rule.

## Merge Status

`NOT MERGED`
