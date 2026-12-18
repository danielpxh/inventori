/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import {setGlobalOptions} from "firebase-functions";
import * as logger from "firebase-functions/logger";

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });

// ---------------------------------------------------------------------------
// Account deletion (Inventori). Runs with admin rights, so it can remove the
// transaction history that the client rules block. Deletes all of the caller's
// data, then the Auth account. Only the signed-in user can delete themselves.
// ---------------------------------------------------------------------------
import {onCall, HttpsError} from "firebase-functions/v2/https";
import {initializeApp, getApps} from "firebase-admin/app";
import {getFirestore, Query} from "firebase-admin/firestore";
import {getAuth} from "firebase-admin/auth";

if (getApps().length === 0) {
  initializeApp();
}

/** Delete every document matching a query, in batches of 400. */
async function deleteAll(query: Query): Promise<void> {
  const db = getFirestore();
  for (;;) {
    const snap = await query.limit(400).get();
    if (snap.empty) return;
    const batch = db.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
}

export const deleteAccount = onCall(async (request) => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError("unauthenticated", "Sign in before deleting your account.");
  }
  const db = getFirestore();
  logger.info("Deleting account", {uid});

  await deleteAll(db.collection("items").where("ownerId", "==", uid));
  await deleteAll(db.collection("transactions").where("ownerId", "==", uid));
  await deleteAll(db.collection("stats").doc(uid).collection("days"));
  await db.collection("stats").doc(uid).delete();
  await getAuth().deleteUser(uid);

  return {ok: true};
});
