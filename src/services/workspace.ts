import { collection, deleteDoc, doc, onSnapshot, query, setDoc, where, Unsubscribe } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Shared workspaces.
 *
 * A workspace is identified by its owner's uid. Items, movements and stats all carry that
 * uid as ownerId. A staff member or viewer has one document at memberships/{their uid}
 * that points at the workspace and gives their role. Only the owner can write these.
 */

export type MemberRole = "staff" | "viewer";
export type WorkspaceRole = "owner" | MemberRole;

export interface Membership {
  workspaceId: string;
  role: MemberRole;
}

export interface MemberRow {
  uid: string;
  role: MemberRole;
}

/** The current user's membership, or null if they own their own workspace. */
export const subscribeToMembership = (
  uid: string,
  onChange: (membership: Membership | null) => void
): Unsubscribe =>
  onSnapshot(
    doc(db, "memberships", uid),
    (snap) => {
      const data = snap.data();
      onChange(data && data.workspaceId ? (data as Membership) : null);
    },
    () => onChange(null)
  );

/** Members of a workspace the signed-in owner manages. */
export const subscribeToMembers = (ownerUid: string, onChange: (rows: MemberRow[]) => void): Unsubscribe =>
  onSnapshot(
    query(collection(db, "memberships"), where("workspaceId", "==", ownerUid)),
    (snap) => onChange(snap.docs.map((d) => ({ uid: d.id, role: (d.data().role as MemberRole) ?? "viewer" }))),
    () => onChange([])
  );

/** Owner only: add a member by their uid, or change their role. */
export const setMember = async (ownerUid: string, memberUid: string, role: MemberRole): Promise<void> => {
  await setDoc(doc(db, "memberships", memberUid), { workspaceId: ownerUid, role, updatedAt: new Date().toISOString() });
};

/** Owner only: remove a member. They fall back to their own (empty) workspace. */
export const removeMember = async (memberUid: string): Promise<void> => {
  await deleteDoc(doc(db, "memberships", memberUid));
};

export const roleLabel = (role: WorkspaceRole): string =>
  role === "owner" ? "Owner" : role === "staff" ? "Staff (can edit)" : "Viewer (read only)";
