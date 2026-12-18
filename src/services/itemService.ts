import { db } from "./firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  runTransaction,
  Unsubscribe,
} from "firebase/firestore";
import {
  InventoryItem,
  NewInventoryItem,
  StockMovementType,
  StockTransaction,
} from "../types";

const itemsRef = collection(db, "items");
const txRef = collection(db, "transactions");

/**
 * Subscribe to the current user's items in real time.
 * Returns an unsubscribe function. Ordered by name for a stable list.
 */
export const subscribeToItems = (
  ownerId: string,
  onData: (items: InventoryItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe => {
  const ownerQuery = query(
    itemsRef,
    where("ownerId", "==", ownerId),
    orderBy("name")
  );
  return onSnapshot(
    ownerQuery,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as InventoryItem[];
      onData(items);
    },
    (err) => onError?.(err)
  );
};

export const addItemDb = async (
  item: NewInventoryItem,
  ownerId: string
): Promise<string> => {
  const docRef = await addDoc(itemsRef, { ...item, ownerId });
  return docRef.id;
};

export const updateItemDb = async (
  id: string,
  data: Partial<InventoryItem>
): Promise<void> => {
  const itemDoc = doc(db, "items", id);
  await updateDoc(itemDoc, { ...data, lastUpdated: new Date().toISOString() });
};

export const deleteItemDb = async (id: string): Promise<void> => {
  const itemDoc = doc(db, "items", id);
  await deleteDoc(itemDoc);
};

/**
 * Apply a stock movement atomically: adjust the item quantity and record a
 * transaction in the same Firestore transaction so they never diverge.
 * `change` is signed (positive raises stock, negative lowers it).
 * Returns the resulting quantity.
 */
export const applyStockMovement = async (
  itemId: string,
  ownerId: string,
  type: StockMovementType,
  change: number,
  reason?: string
): Promise<number> => {
  const itemDoc = doc(db, "items", itemId);
  const now = new Date().toISOString();

  const resultingQuantity = await runTransaction(db, async (tx) => {
    const snap = await tx.get(itemDoc);
    if (!snap.exists()) {
      throw new Error("Item no longer exists.");
    }
    const current = (snap.data().quantity as number) ?? 0;
    const next = current + change;
    if (next < 0) {
      throw new Error("Not enough stock for this movement.");
    }
    tx.update(itemDoc, { quantity: next, lastUpdated: now });

    const newTx = doc(txRef);
    const transaction: StockTransaction = {
      itemId,
      itemName: (snap.data().name as string) ?? "",
      ownerId,
      type,
      change,
      resultingQuantity: next,
      reason: reason ?? "",
      createdAt: now,
    };
    tx.set(newTx, transaction);
    return next;
  });

  return resultingQuantity;
};

/** Subscribe to the transaction history for a single item (most recent first). */
export const subscribeToItemHistory = (
  ownerId: string,
  itemId: string,
  onData: (txns: StockTransaction[]) => void,
  onError?: (err: Error) => void
): Unsubscribe => {
  const historyQuery = query(
    txRef,
    where("ownerId", "==", ownerId),
    where("itemId", "==", itemId),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(
    historyQuery,
    (snapshot) => {
      const txns = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as StockTransaction[];
      onData(txns);
    },
    (err) => onError?.(err)
  );
};

/** Subscribe to the most recent stock movements across all items. */
export const subscribeToTransactions = (
  ownerId: string,
  onData: (txns: StockTransaction[]) => void,
  onError?: (err: Error) => void,
  max = 500
): Unsubscribe => {
  const q = query(
    txRef,
    where("ownerId", "==", ownerId),
    orderBy("createdAt", "desc"),
    limit(max)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as StockTransaction[]
      );
    },
    (err) => onError?.(err)
  );
};
