import { getApp } from "firebase/app";
import { getFunctions, httpsCallable } from "firebase/functions";

/**
 * Permanently delete the signed-in account and all of its data.
 * Runs on the server (deleteAccount Cloud Function). Irreversible.
 */
export const deleteAccountRemote = async (): Promise<void> => {
  const fn = httpsCallable(getFunctions(getApp(), "us-central1"), "deleteAccount");
  await fn({});
};
