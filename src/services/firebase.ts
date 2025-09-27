import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  // initializeAuth,
  // getReactNativePersistence,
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

// const auth = initializeAuth(app, {
//   persistence: getReactNativePersistence(AsyncStorage),
// });

// export { auth };

export const auth = getAuth(app);
// export const auth = initializeAuth(app);
