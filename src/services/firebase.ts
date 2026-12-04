import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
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

const firebaseConfig = {
  apiKey: "AIzaSyCck57u_ok8-iz9gg-n5i9wDfiQJkemJgQ",
  authDomain: "inventori-8198f.firebaseapp.com",
  projectId: "inventori-8198f",
  storageBucket: "inventori-8198f.firebasestorage.app",
  messagingSenderId: "287367535207",
  appId: "1:287367535207:web:455ebde3b63b9efb40d2c2",
  measurementId: "G-WQRKDCLKJV",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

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
