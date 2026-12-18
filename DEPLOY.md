# Deploying Inventori

Firebase project: `inventori-8198f`
Live web app: https://inventori-8198f.web.app

Run all commands from the project folder:

```powershell
cd "D:\Projects 2025\Inventori\Inventori"
```

## 1. One-time setup

```powershell
npm ci --legacy-peer-deps
firebase login
```

`.env.local` must hold the public Firebase and Google client values. Never put the Google client secret in any `.env*` file or any `EXPO_PUBLIC_` variable.

## 2. Run locally (web)

```powershell
npx expo start --web --clear
```

Use `--clear` after dependency changes. It opens http://localhost:8081.

## 3. Check before deploying

```powershell
node node_modules/typescript/bin/tsc --noEmit -p .
node node_modules/jest/bin/jest.js --ci
```

Both should pass. The functions project has one known warning in `functions/src/genkit-sample.ts` (an unused template variable). It does not block deploys.

## 4. Deploy the web app (Hosting)

Build, then deploy the `dist-web` folder:

```powershell
Remove-Item -Recurse -Force dist-web -ErrorAction SilentlyContinue
npx expo export --platform web --output-dir dist-web
firebase deploy --only hosting --project inventori-8198f
```

Afterwards, open https://inventori-8198f.web.app and hard-refresh (Ctrl+F5).

## 5. Deploy Firestore security rules

Only needed when `firestore.rules` changes:

```powershell
firebase deploy --only firestore:rules --project inventori-8198f
```

## 6. Deploy Firestore indexes

Only needed when `firestore.indexes.json` changes:

```powershell
firebase deploy --only firestore:indexes --project inventori-8198f
```

## 7. Deploy Cloud Functions (needs the Blaze plan)

Deploys the `deleteAccount` function:

```powershell
firebase deploy --only functions --project inventori-8198f
```

## 8. Deploy everything at once

```powershell
firebase deploy --project inventori-8198f
```

Use this only after step 4 has produced a fresh `dist-web` folder.

## Sample data (development only)

The "Add 300 sample items" button is under **Settings → Developer**. It only appears in dev builds (`npx expo start --web`). It adds items to the signed-in account. It is not on the live site.

## Notes

- `dist-web/` is build output. It is gitignored and should not be committed.
- After deploying, check the live site: sign in, switch tabs, and confirm the Settings theme toggle works.
- If a deploy asks you to log in again, run `firebase login --reauth`.
