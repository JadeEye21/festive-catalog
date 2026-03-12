# PBI-BL-07 Local PR — Performance Improvement

## Summary

Three practical, high-impact performance improvements:

1. **Lazy-load screens** — All 9 screens converted to `React.lazy()` with `Suspense` spinner fallback. Only the active screen loads; others deferred until navigation.
2. **Bundle splitting** — Vite `manualChunks` splits vendor (React/Router), db (Dexie), and ui (Lucide) into separate cached chunks. Eliminates 500KB chunk warning.
3. **Image lazy loading** — `loading="lazy"` + `decoding="async"` on all item photo `<img>` tags in list views (StockScreen, PricesScreen, CatalogScreen). Modal preview excluded.

## Files Changed

- `src/App.tsx` — lazy imports + Suspense wrapper + ScreenLoader component
- `vite.config.ts` — manualChunks build config
- `src/screens/StockScreen.tsx` — img lazy attrs
- `src/screens/PricesScreen.tsx` — img lazy attrs
- `src/screens/CatalogScreen.tsx` — img lazy attrs (2 list images, form preview)

## Build Output

Largest chunk: 274KB (down from 635KB). No chunk size warnings.

## Test Plan

- Format, lint, build: all pass
- Manual verification: all screens load correctly on navigation
- UAT: passed
