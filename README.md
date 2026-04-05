# Ruchkar Udyog

Inventory management and invoicing app built for a home-based food business. Runs offline-first on Android with optional Google Sheets cloud backup.

**Live**: Android APK (Capacitor)  
**Stack**: React 19 · TypeScript · Vite · Tailwind CSS v4 · Dexie.js · Capacitor  
**Version**: 3.0.0

---

## Why This Exists

My mother runs a small festive snacks business from home. She was tracking inventory, pricing, and customer invoices in a paper notebook. This app replaces that notebook with something she can use on her phone -- even when there's no internet.

---

## Features

### Inventory & Stock

- **Catalog management** with categories (sweet, savoury, special) and Hinglish aliases for fuzzy search
- **Multi-denomination stock tracking** -- same item can exist in 250gm, 500gm, 1kg packs simultaneously
- **Stock splitting** -- convert 2×500gm packs into 4×250gm packs with automatic cost recalculation
- **Supplier tracking** and purchase payment method (UPI/Cash) per stock entry

### Pricing & Cost Accounting

- **Per-denomination selling prices** with effective-from dating
- **Weighted-average cost of goods** calculated at point of sale, stored per invoice line
- **Profit visibility** through `unitBuyingCostAtSale` and `totalCostAtSale` fields

### Invoicing

- **Invoice generation** with auto-incrementing bill numbers, customer details, special requests, and delivery charges
- **Stock validation** at sale time -- prevents selling more than available per denomination
- **Bill image generation** (html-to-image) with a print-ready template and WhatsApp sharing via Capacitor Share API

### Offline-First Architecture

- **IndexedDB** (Dexie.js v4) as primary data store -- app works entirely offline
- **Sync queue** -- all local writes are queued and pushed to Google Sheets when connectivity is available
- **Google Sheets API** integration using service account JWT auth (jose library) for cloud backup
- **Batch push sync** with retry on 429 rate limits and exponential backoff

### Quality & Testing

- **40+ E2E tests** (Playwright) covering 11 test flows: full item lifecycle, out-of-stock guards, multi-denomination sales, stock splitting, invoice edge cases, validation guards, catalog CRUD, stock validation, price validation, settings/auth, and search
- **Pre-commit hooks** (Husky + lint-staged) running ESLint + Prettier on every commit
- **8 Dexie database migrations** with data integrity upgrades (quantity normalization, total recalculation)

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                   React 19 UI                    │
│  (lazy-loaded screens, Radix UI, Tailwind v4)   │
├─────────────────────────────────────────────────┤
│              Custom React Hooks                  │
│  useItems · useStock · useInvoices · useSync     │
│  useSellingPrices · useSearch · useTheme         │
├─────────────────────────────────────────────────┤
│           Dexie.js (IndexedDB)                   │
│  items · stockEntries · sellingPrices            │
│  invoices · invoiceLines · syncQueue             │
├──────────────────────┬──────────────────────────┤
│    Sync Queue        │   Google Sheets API       │
│  (offline writes)    │  (JWT auth, batch push)   │
├──────────────────────┴──────────────────────────┤
│          Capacitor (Android Native)              │
│  Share API · Filesystem · CapacitorHttp          │
└─────────────────────────────────────────────────┘
```

---

## Screens

| Screen             | Purpose                                                            |
| ------------------ | ------------------------------------------------------------------ |
| **Home**           | Dashboard with today's sales, revenue stats, and quick actions     |
| **Catalog**        | Add/edit/delete items with categories and aliases                  |
| **Stock**          | Add stock entries, view history, initiate stock splits             |
| **Split Stock**    | Split N packs of one denomination into another                     |
| **Prices**         | Set per-denomination selling prices with collapsible cards         |
| **Sale**           | Create invoices with item selection, quantity, price override      |
| **Invoices**       | Invoice history with search and date filtering                     |
| **Invoice Detail** | Line-item breakdown with bill image generation and sharing         |
| **Orders**         | Placeholder for future order management                            |
| **Settings**       | Auth-gated sync configuration (Google service account credentials) |

---

## Tech Stack

| Layer            | Technology                                                                                           |
| ---------------- | ---------------------------------------------------------------------------------------------------- |
| **UI**           | React 19, React Router v7, Tailwind CSS v4, Radix UI (Popover), cmdk (command palette), Lucide icons |
| **State**        | Dexie React Hooks (live queries from IndexedDB)                                                      |
| **Storage**      | Dexie.js v4 (IndexedDB), localStorage (auth credentials)                                             |
| **Cloud Sync**   | Google Sheets API v4, JWT auth via jose, sync queue with batch processing                            |
| **Mobile**       | Capacitor 8 (Android), native Share and Filesystem plugins                                           |
| **Search**       | Fuse.js fuzzy search with Hinglish alias support                                                     |
| **Testing**      | Playwright (40+ E2E tests), serial test flows with shared browser state                              |
| **Code Quality** | ESLint 9, Prettier, Husky, lint-staged, TypeScript strict mode                                       |
| **Build**        | Vite 7, @vitejs/plugin-react                                                                         |

---

## Getting Started

### Prerequisites

- Node.js 20+
- Android Studio (for mobile builds)

### Development

```bash
npm install
npm run dev          # Start dev server at localhost:5173
```

### Build & Deploy

```bash
npm run build                # TypeScript check + Vite production build
npm run cap:sync:android     # Build + sync to Android project
npm run cap:open:android     # Open in Android Studio
npm run android:build:debug  # Build debug APK
```

### Testing

```bash
npm run test:e2e      # Run Playwright E2E suite (headless)
npm run test:e2e:ui   # Run with Playwright UI mode
```

### Code Quality

```bash
npm run lint          # ESLint check
npm run lint:fix      # ESLint auto-fix
npm run format        # Prettier format
npm run format:check  # Prettier check
```

---

## Project Structure

```
src/
├── components/
│   ├── invoice/         # Bill template for image generation
│   ├── layout/          # AppShell, navigation (bottom + sidebar)
│   ├── shared/          # Reusable: SearchBar, ComboSelect, Toast, StatCard, ConfirmDialog
│   └── ui/              # Primitives: Button, Popover, Command palette
├── db/
│   ├── database.ts      # Dexie schema (8 migrations)
│   ├── seed.ts          # Sample data seeder
│   └── syncQueue.ts     # Offline sync queue management
├── hooks/               # Custom hooks for all domain logic
├── lib/                 # Utilities: invoice numbering, search aliases, image export
├── screens/             # Route-level screen components
├── services/            # Google Sheets client, auth, sync push/pull
└── types/               # TypeScript interfaces (Item, StockEntry, Invoice, etc.)
```

---

## License

Private project. Not open for contributions.
