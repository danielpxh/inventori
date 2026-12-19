import React, { createContext, useState, useEffect, useCallback } from "react";
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  User,
} from "firebase/auth";
import { auth } from "../services/firebase";

interface AuthContextProps {
  user: User | null;
  /** True until Firebase has restored the previous session. */
  initializing: boolean;
  /** Each action resolves to an error message, or null on success. */
  login: (email: string, password: string) => Promise<string | null>;
  register: (firstName: string, lastName: string, email: string, password: string) => Promise<string | null>;
  resetPassword: (email: string) => Promise<string | null>;
  updateName: (firstName: string, lastName: string) => Promise<string | null>;
  changePassword: (current: string, next: string) => Promise<string | null>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextProps>({} as AuthContextProps);

/** Map Firebase auth error codes to messages a person can act on. */
export const authErrorMessage = (code: string): string => {
  switch (code) {
    case "auth/invalid-email":
      return "That email address doesn't look right.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/user-not-found":
    case "auth/invalid-credential":
    case "auth/wrong-password":
      return "Email or password is incorrect.";
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "No connection. Check your internet and try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method isn't enabled for the app yet.";
    case "auth/unauthorized-domain":
      return "This web address isn't authorised for sign-in. Add it in Firebase → Authentication → Settings.";
    case "auth/requires-recent-login":
      return "For security, sign out and sign in again before changing this.";
    default:
      return "Something went wrong. Please try again.";
  }
};

const joinName = (first: string, last: string) => [first.trim(), last.trim()].filter(Boolean).join(" ");

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  // updateProfile mutates the same User instance, so bump a counter to re-render.
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
    });
    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return null;
    } catch (err: any) {
      return authErrorMessage(err?.code ?? "");
    }
  }, []);

  const register = useCallback(async (firstName: string, lastName: string, email: string, password: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: joinName(firstName, lastName) });
      setTick((t) => t + 1); // re-render consumers so the new name shows
      return null;
    } catch (err: any) {
      return authErrorMessage(err?.code ?? "");
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return null;
    } catch (err: any) {
      return authErrorMessage(err?.code ?? "");
    }
  }, []);

  const updateName = useCallback(
    async (firstName: string, lastName: string) => {
      if (!auth.currentUser) return "You're signed out.";
      try {
        const name = joinName(firstName, lastName);
        await updateProfile(auth.currentUser, { displayName: name });
        setTick((t) => t + 1);
        return null;
      } catch (err: any) {
        return authErrorMessage(err?.code ?? "");
      }
    },
    []
  );

  const changePassword = useCallback(async (current: string, next: string) => {
    const u = auth.currentUser;
    if (!u || !u.email) return "You're signed out.";
    try {
      const cred = EmailAuthProvider.credential(u.email, current);
      await reauthenticateWithCredential(u, cred);
      await updatePassword(u, next);
      return null;
    } catch (err: any) {
      return authErrorMessage(err?.code ?? "");
    }
  }, []);

  const logout = useCallback(() => signOut(auth), []);

  return (
    <AuthContext.Provider value={{ user, initializing, login, register, resetPassword, updateName, changePassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
