import { useEffect, useState } from "react";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { auth } from "../services/firebase";
import { GOOGLE_CLIENT_IDS, isGoogleConfigured } from "../config/google";
import { authErrorMessage } from "../contexts/AuthContext";

// Lets the browser popup hand control back to the app after sign-in (needed on web).
WebBrowser.maybeCompleteAuthSession();

/**
 * Google sign-in via Firebase. Requests a Google ID token, then exchanges it
 * for a Firebase credential so the user lands in the same account system as email sign-in.
 */
export function useGoogleSignIn() {
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest(GOOGLE_CLIENT_IDS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!response) return;
    if (response.type === "success") {
      const idToken = response.params.id_token;
      if (!idToken) {
        setError("Google didn't return a sign-in token. Please try again.");
        return;
      }
      setBusy(true);
      setError(null);
      signInWithCredential(auth, GoogleAuthProvider.credential(idToken))
        .catch((e: any) => setError(authErrorMessage(e?.code ?? "")))
        .finally(() => setBusy(false));
    } else if (response.type === "error") {
      setError("Google sign-in failed. Please try again.");
    }
    // "dismiss" / "cancel" are normal user actions: no message.
  }, [response]);

  return {
    configured: isGoogleConfigured(),
    ready: !!request && isGoogleConfigured(),
    busy,
    error,
    signIn: () => {
      setError(null);
      return promptAsync();
    },
  };
}
