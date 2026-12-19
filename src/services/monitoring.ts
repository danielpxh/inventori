import * as Sentry from "@sentry/react-native";

// Public DSN (safe in the app). Leave empty to keep crash reporting off.
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN ?? "";

let started = false;

/** Start crash reporting once at launch. Does nothing when no DSN is set. */
export function startMonitoring(): void {
  if (started || !dsn) return;
  started = true;
  Sentry.init({
    dsn,
    enabled: !__DEV__,
    tracesSampleRate: 0,
  });
}

export function captureError(error: Error, context?: Record<string, unknown>): void {
  if (!started) return;
  Sentry.captureException(error, { extra: context });
}
