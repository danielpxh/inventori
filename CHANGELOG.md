# Changelog

All notable changes to Inventori. Format follows [Keep a Changelog](https://keepachangelog.com). Versions follow [Semantic Versioning](https://semver.org).

## Unreleased

### Fixed
- The sample-data import no longer fails on products without a photo.
- Load and import errors name the write that failed, such as "products batch 1" or "stock totals".
- Removing sample items now uses two queries instead of one per item, so it sends far fewer requests.

### Changed
- Project documentation: README added, and the deploy guide is copied into the deploy skill.

## 1.2.0 - 2026-12-19

Currency conversion, developer sample-data tools and developer roles.

### Added
- Prices are stored in USD and shown in your display currency (MYR by default).
- Live exchange rates from open.er-api.com, cached for a day, with a manual rate override and a converter.
- Sample data in `sample-data/items.json` (300 products).
- Developer tools in Settings: load sample items, import JSON, export JSON, and remove sample items.
- Opening-stock movements, so Reports match the stock when sample items load.
- Developer access through `roles/{uid}`, set in the Firebase console.
- Toast notifications for developer tasks.
- Loader shown on each tab switch and while the icon font loads.

### Changed
- Item lookups and barcode checks use indexes instead of scanning the list.
- Placeholder legal and support details replaced with fictional values.

### Fixed
- The icon font is no longer skipped by Hosting (the ignore rule was narrowed to the top-level `node_modules`).
- Undefined optional fields are dropped before writes, since Firestore rejects them.
- `react-refresh` added as a dev dependency, so the web bundle builds.
- TypeScript errors for the CSS import and the functions `rootDir`.

### Security
- Owners can delete only their own opening-stock movements for `SKU-*` items. Other movements stay append-only.
- `roles/{uid}` is readable by its owner and cannot be written by clients.

## 1.1.0 - 2026-12-19

Google sign-in, dark mode, reports and tab navigation.

### Added
- Google sign-in.
- Dark mode and a light/dark toggle on every header.
- Reports: value by category, top products and movement summaries for 7 days, 30 days or all time.
- Tab-based navigation, with a sidebar on wide web screens.
- Privacy Policy and Terms of Service screens.
- Account deletion, through a Cloud Function.

### Changed
- Olive colour palette. Cool tones (blue, indigo) removed.

## 1.0.0 - 2026-12-08

First production release, on `main`.

### Added
- Email and password sign-in, sign-up and password reset.
- Inventory with add, edit, duplicate, delete and stock movements.
- Per-user data, protected by Firestore rules.
- Production build setup: auth persistence, EAS configuration and app identifiers.

### Fixed
- EAS build: lockfile synced and dependencies placed correctly.
- Removed an unused auth package that broke `npm ci`.

## 0.5.0 - 2026-12-07

### Added
- EAS project configuration and expo-updates.
- An iOS simulator build profile.

## 0.4.0 - 2026-12-04

### Added
- Production build preparation: auth persistence, EAS configuration and app identifiers.

## 0.3.0 - 2026-12-04

### Added
- A full inventory management system: products, stock movements, alerts and reports.

## 0.2.0 - 2026-12-04

### Added
- Per-user inventory with ownership-based Firestore rules.

## 0.1.0 - 2025-10-05

### Added
- Registration, login and forgot-password screens.
