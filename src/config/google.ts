/**
 * Google sign-in client IDs, read from env files (see .env.example).
 * Expo inlines EXPO_PUBLIC_* values at build time. These IDs are public by design,
 * but the client SECRET must never be added here or to any EXPO_PUBLIC_ variable.
 *
 * - web: used by Expo Go, the browser and as the Firebase audience.
 * - ios / android: only needed for standalone builds.
 *
 * Each variable must be read directly as process.env.NAME so Expo can inline it.
 */
export const GOOGLE_CLIENT_IDS = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "",
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || undefined,
};

/** The web ID is enough for Expo Go and web. */
export const isGoogleConfigured = (): boolean => GOOGLE_CLIENT_IDS.webClientId.length > 0;
