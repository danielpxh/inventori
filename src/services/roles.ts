import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Roles live in Firestore at roles/{uid}.
 *   - No document, or developer is not true: a regular user.
 *   - roles/{uid} with developer: true: a developer (sample-data and import/export tools).
 *
 * Only you can create or change these, in the Firebase console. The app
 * can read its own role but cannot write it (see firestore.rules).
 */
export const subscribeToIsDeveloper = (
  uid: string,
  onChange: (isDeveloper: boolean) => void
): (() => void) =>
  onSnapshot(
    doc(db, "roles", uid),
    (snap) => onChange(snap.data()?.developer === true),
    () => onChange(false)
  );
