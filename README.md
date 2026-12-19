# Inventori

Inventory management for small businesses. Track products, stock movements, low-stock alerts and reports, on web, Android and iOS.

Live web app: https://inventori-8198f.web.app

## Features

- **Products:** create, edit, duplicate and delete items with SKU, barcode, category, location, supplier, unit, price, cost and minimum stock.
- **Stock movements:** receive, issue and adjust stock. Every change writes an audit record and updates totals in the same transaction.
- **Scanner:** find or create a product by barcode.
- **Alerts:** low-stock and out-of-stock items, with suggested reorder quantities. Export as CSV.
- **Reports:** value and cost by category, top products, and movements for 7 days, 30 days or all time.
- **Currency:** prices are stored in USD and shown in your display currency (MYR by default). Rates come from an online service, with a manual override and a converter.
- **Accounts:** email and password, Google sign-in, password reset, and account deletion.
- **Themes:** light, dark, or follow the system.
- **Offline (web):** Firestore local cache, so changes sync when you reconnect.

## Tech stack

- React Native 0.81, Expo SDK 54, React 19, TypeScript (strict)
- Web via react-native-web
- Firebase: Authentication, Cloud Firestore, Hosting, Cloud Functions (v2)
- Tests: Jest with jest-expo and React Native Testing Library
- Optional crash reporting: Sentry (off unless a DSN is set)

## Getting started

### Prerequisites

- Node.js 20 or newer
- npm
- Firebase CLI (`npm install -g firebase-tools`), logged in with `firebase login`
- For native builds: Expo Go, or Android Studio or Xcode

### Install

```powershell
npm ci --legacy-peer-deps
```

### Environment

Create `.env.local` in the project root. Only **public** values go here. Every variable starts with `EXPO_PUBLIC_`, so it ends up in the app bundle.

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=
EXPO_PUBLIC_SENTRY_DSN=
```

`.env.example` lists every variable. `.env.production` holds the public production values.

**Never** put a Google OAuth client secret, a service account key, or any other secret in a `.env` file or an `EXPO_PUBLIC_` variable.

### Run

```powershell
npm run web        # web, http://localhost:8081
npm start          # Expo dev server (Expo Go, Android, iOS)
npm run android
npm run ios        # macOS only
```

Use `npx expo start --web --clear` after dependency changes.

## Scripts

| Command | What it does |
|---|---|
| `npm test` | Run the Jest suites (21 tests, 4 suites) |
| `npm run typecheck` | TypeScript check with no output files |
| `npx expo export --platform web --output-dir dist-web` | Build the web app |

Run both checks before a commit or deploy.

## Project structure

```
App.tsx                 Navigation, auth gate, web sidebar, loader
src/
  components/           Shared UI (ui.tsx), Toast, LoadingScreen, ErrorBoundary
  contexts/             Auth, Inventory (live data), Settings (theme, currency)
  hooks/                Layout (wide-web breakpoint)
  screens/              One file per screen
  services/             Firebase, item and stock operations, rates, roles, account, monitoring
  theme/                Palettes, typography, spacing
  utils/                Formatting, validation, CSV, logging, sample data helpers
  __tests__/            Jest tests
functions/              Cloud Functions (account deletion)
sample-data/items.json  300 sample products for development
firestore.rules         Security rules (owner-only data, roles)
firebase.json           Hosting, rules and indexes config
DEPLOY.md               Deploy commands
.claude/skills/         Project skills for commit, push, changelog, deploy and reviews
```

## Data model

- `items/{id}`: a product, owned by `ownerId`.
- `transactions/{id}`: a stock movement (`in`, `out`, `adjust`). Append-only. Owners can delete only their own sample "Opening stock" entries.
- `stats/{uid}` and `stats/{uid}/days/{yyyy-mm-dd}`: all-time and daily totals, updated with each movement.
- `roles/{uid}`: `developer: true` enables developer tools. Clients can read their own role and cannot write it. Set it in the Firebase console.

Security rules allow each user to read and write only their own data.

## Developer tools

Settings → **Developer** appears only for accounts with `roles/{uid}.developer = true`. The tools:

- **Remove sample items:** deletes `SKU-*` sample products and their opening-stock movements, and takes the amounts out of the totals.
- **Load sample items:** adds `sample-data/items.json` with an opening stock movement for each item.
- **Import JSON file** (web) and **Export items as JSON** (web).

## Deploying

See [DEPLOY.md](DEPLOY.md). In short:

```powershell
npx expo export --platform web --output-dir dist-web
firebase deploy --only hosting --project inventori-8198f
firebase deploy --only firestore:rules --project inventori-8198f
```

## Testing

```powershell
npm test
```

Manual checks are listed in `.claude/skills/qa-tester/SKILL.md`.

## Contributing

1. Work on `development`. Keep changes focused.
2. Run `npm run typecheck` and `npm test`. Both must pass.
3. Update `CHANGELOG.md` under **Unreleased**.
4. Open a pull request into `main`.

## Legal

Privacy Policy and Terms of Service are available in the app (Settings → Legal & privacy). They are templates and need review before public release.

## Licence

Private. All rights reserved unless a licence is added.
