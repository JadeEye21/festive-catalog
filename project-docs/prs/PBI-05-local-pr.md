# PBI-05 Local PR

## Title

`feat(pbi-05): add reusable shared UI components for core workflows`

## Scope

Build reusable UI components needed by upcoming catalog, stock, pricing, invoice, and dashboard screens, with senior-friendly sizing and color-coded actions.

## Changes

- Added `SearchBar` (`src/components/shared/SearchBar.tsx`)
  - 48px+ input height
  - search icon + clear action
- Added `ItemSelector` (`src/components/shared/ItemSelector.tsx`)
  - integrated with `useSearch` (PBI-04)
  - searchable list + select callback + optional "Add new item"
- Added `ConfirmDialog` (`src/components/shared/ConfirmDialog.tsx`)
  - blocking modal
  - configurable confirm/cancel labels
  - default and danger confirm variants
- Added toast foundation:
  - `ToastProvider` (`src/components/shared/ToastNotification.tsx`)
  - `useToast` hook (`src/components/shared/useToast.ts`)
  - context/types (`src/components/shared/toastContext.ts`)
  - auto-dismiss after 3s
- Added `EmptyState` (`src/components/shared/EmptyState.tsx`)
- Added `StatCard` (`src/components/shared/StatCard.tsx`)
- Added `PageHeader` (`src/components/shared/PageHeader.tsx`)
- Added `PaymentMethodBadge` (`src/components/shared/PaymentMethodBadge.tsx`)
  - color coding for UPI/CASH/MIXED
- Added shared exports barrel (`src/components/shared/index.ts`)
- Wired `ToastProvider` at app root in `src/App.tsx`

## Acceptance Criteria Check

- [x] Large touch targets and readable typography
- [x] Components are prop-driven and reusable
- [x] SearchBar + ItemSelector leverage fuzzy search hook
- [x] Confirm dialog blocks interaction while open
- [x] Toasts stack and auto-dismiss
- [x] Components compile and render for mobile + desktop layouts

## Code Review Checklist

- [x] No screen-specific business logic embedded in shared components
- [x] Accessible labels/controls present for interactive inputs
- [x] Component interfaces are typed for reuse

## QA Checklist

- [x] Lint passes
- [x] Format check passes
- [x] Build passes

## Merge Decision

`PENDING UAT`
