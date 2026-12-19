import { initializeApp } from "firebase/app";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { Platform } from "react-native";
import {
  initializeAuth,
  getAuth,
  // getReactNativePersistence lives in the React Native bundle that Metro
  // resolves at build time, but it is intentionally absent from the shipped
  // TypeScript types, so TS reports it as missing even though it works on a
  // device. We import it and silence the type error below.
  // @ts-ignore - getReactNativePersistence is provided by the RN entry point
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Firebase web config is public by design (security comes from Firestore/Auth rules).
// Read with literal process.env names so Expo inlines them at build time.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? "",
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID ?? "",
};

const app = initializeApp(firebaseConfig);

/**
 * On web, cache data in IndexedDB so the app keeps working offline and loads
 * faster. Native uses the default in-memory cache. initializeFirestore throws
 * if called twice (e.g. Fast Refresh), so we fall back to getFirestore().
 */
let firestoreInstance;
try {
  firestoreInstance =
    Platform.OS === "web"
      ? initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })
      : getFirestore(app);
} catch {
  firestoreInstance = getFirestore(app);
}
export const db = firestoreInstance;

/**
 * Initialize Auth with AsyncStorage persistence so sessions survive an app
 * restart. initializeAuth throws if called twice (e.g. on Fast Refresh), so we
 * fall back to getAuth() if it has already been initialized.
 */
let authInstance;
try {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  authInstance = getAuth(app);
}

export const auth = authInstance;
