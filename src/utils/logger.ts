import { captureError } from "../services/monitoring";

/**
 * Single place for reporting errors: logs to the console and, when crash
 * reporting is configured, sends the error to Sentry.
 */
export function logError(error: unknown, context?: Record<string, unknown>): void {
  const err = error instanceof Error ? error : new Error(String(error));
  console.error("[Inventori]", err.message, context ?? "", err.stack ?? "");
  captureError(err, context);
}
