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
  getDocs,
  setDoc,
  writeBatch,
  getDoc,
  increment,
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

/** Movement totals, kept current inside each stock transaction. */
export type MovementTotals = { totalIn: number; totalOut: number; totalMovements: number };
/** Per-day movement totals (day = UTC yyyy-mm-dd). */
export type DayStats = { day: string; in: number; out: number; movements: number };

const statsDoc = (uid: string) => doc(db, "stats", uid);
const dayDoc = (uid: string, day: string) => doc(db, "stats", uid, "days", day);
const dayKeyOf = (iso: string) => iso.slice(0, 10);

/** Most recent movements loaded live. Reports show a notice when this is reached. */
export const TRANSACTION_HISTORY_LIMIT = 500;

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

/** Firestore rejects undefined values. Drop them before writing. */
const stripUndefined = <T extends object>(obj: T): T =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T;

/**
 * Add items together with an opening "in" movement for their starting quantity,
 * so the transaction log, all-time totals and daily stats match the stock.
 * Items are written first: transaction rules check that the parent item exists.
 * Returns the number of items written.
 */
/** Label a write step so a permission error says which step was refused. */
const step = async <T,>(label: string, fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (e: any) {
    throw new Error(`${label}: ${e?.message ?? e}`);
  }
};

export const addItemsWithOpeningStock = async (items: NewInventoryItem[], ownerId: string): Promise<number> => {
  const refs = items.map(() => doc(itemsRef));

  // 1. Products (batches of 400, the Firestore per-batch limit).
  for (let i = 0; i < items.length; i += 400) {
    await step(`products batch ${i / 400 + 1}`, async () => {
      const batch = writeBatch(db);
      items.slice(i, i + 400).forEach((item, k) => {
        batch.set(refs[i + k], stripUndefined({ ...item, ownerId }));
      });
      await batch.commit();
    });
  }

  // 2. Opening movements for items that start with stock, and matching totals.
  const openings = items
    .map((item, idx) => ({ item, ref: refs[idx] }))
    .filter(({ item }) => item.quantity > 0);

  let totalIn = 0;
  const days = new Map<string, { in: number; movements: number }>();

  for (let i = 0; i < openings.length; i += 400) {
    await step(`opening movements batch ${i / 400 + 1}`, async () => {
      const batch = writeBatch(db);
      for (const { item, ref } of openings.slice(i, i + 400)) {
        const createdAt = item.createdAt || new Date().toISOString();
        batch.set(doc(txRef), {
          itemId: ref.id,
          itemName: item.name,
          ownerId,
          type: "in" as StockMovementType,
          change: item.quantity,
          resultingQuantity: item.quantity,
          reason: "Opening stock",
          createdAt,
        } satisfies StockTransaction);
      }
      await batch.commit();
    });
  }

  for (const { item } of openings) {
    totalIn += item.quantity;
    const key = dayKeyOf(item.createdAt || new Date().toISOString());
    const cur = days.get(key) ?? { in: 0, movements: 0 };
    cur.in += item.quantity;
    cur.movements += 1;
    days.set(key, cur);
  }

  // 3. Totals and daily stats, incremented so earlier data is kept.
  const entries = Array.from(days.entries());
  await step("stock totals", async () => {
    const totalsBatch = writeBatch(db);
    totalsBatch.set(
      statsDoc(ownerId),
      { totalIn: increment(totalIn), totalMovements: increment(openings.length), totalOut: increment(0) },
      { merge: true }
    );
    await totalsBatch.commit();
  });

  for (let i = 0; i < entries.length; i += 400) {
    await step(`daily stats batch ${i / 400 + 1}`, async () => {
      const batch = writeBatch(db);
      for (const [key, v] of entries.slice(i, i + 400)) {
        batch.set(
          dayDoc(ownerId, key),
          { day: key, in: increment(v.in), out: increment(0), movements: increment(v.movements) },
          { merge: true }
        );
      }
      await batch.commit();
    });
  }

  return items.length;
};

/**
 * Full backup: every product and every movement for the owner, not just the recent history.
 * Two queries, so the cost does not grow per item.
 */
export const fetchFullBackup = async (ownerId: string): Promise<{
  version: number;
  exportedAt: string;
  items: InventoryItem[];
  transactions: StockTransaction[];
}> => {
  const [itemSnap, txSnap] = await Promise.all([
    getDocs(query(itemsRef, where("ownerId", "==", ownerId))),
    getDocs(query(txRef, where("ownerId", "==", ownerId), orderBy("createdAt", "asc"))),
  ]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    items: itemSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as InventoryItem),
    transactions: txSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as StockTransaction),
  };
};

/**
 * Dev only: remove the sample items (SKU-*) and their opening-stock movements,
 * and take those amounts back out of the totals and daily stats.
 * Movements are deleted before items because the delete rule checks the item still exists.
 */
export const removeSampleItems = async (ownerId: string): Promise<{ items: number; movements: number }> => {
  const all = await getDocs(query(itemsRef, where("ownerId", "==", ownerId)));
  const sample = all.docs.filter((d) => String(d.data().sku ?? "").startsWith("SKU-"));

  // One query for all opening-stock movements, matched to sample items in memory.
  const sampleIds = new Set(sample.map((d) => d.id));
  const openings = await getDocs(
    query(txRef, where("ownerId", "==", ownerId), where("reason", "==", "Opening stock"))
  );

  let totalIn = 0;
  let totalOut = 0;
  let count = 0;
  const days = new Map<string, { in: number; movements: number }>();
  const txRefsToDelete: ReturnType<typeof doc>[] = [];

  openings.forEach((t) => {
    const data = t.data() as StockTransaction;
    if (!sampleIds.has(data.itemId)) return;
    txRefsToDelete.push(t.ref);
    const inUnits = data.change > 0 ? data.change : 0;
    totalIn += inUnits;
    totalOut += data.change < 0 ? -data.change : 0;
    count += 1;
    const key = dayKeyOf(data.createdAt);
    const cur = days.get(key) ?? { in: 0, movements: 0 };
    cur.in += inUnits;
    cur.movements += 1;
    days.set(key, cur);
  });

  // 1. Movements first (the rule needs the item to still exist).
  for (let i = 0; i < txRefsToDelete.length; i += 400) {
    const batch = writeBatch(db);
    txRefsToDelete.slice(i, i + 400).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }

  // 2. The sample items.
  for (let i = 0; i < sample.length; i += 400) {
    const batch = writeBatch(db);
    sample.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }

  // 3. Take the amounts back out of the totals and daily stats.
  if (count > 0) {
    const totalsBatch = writeBatch(db);
    totalsBatch.set(
      statsDoc(ownerId),
      { totalIn: increment(-totalIn), totalOut: increment(-totalOut), totalMovements: increment(-count) },
      { merge: true }
    );
    await totalsBatch.commit();

    const entries = Array.from(days.entries());
    for (let i = 0; i < entries.length; i += 400) {
      const batch = writeBatch(db);
      for (const [key, v] of entries.slice(i, i + 400)) {
        batch.set(
          dayDoc(ownerId, key),
          { day: key, in: increment(-v.in), movements: increment(-v.movements) },
          { merge: true }
        );
      }
      await batch.commit();
    }
  }

  return { items: sample.length, movements: count };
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
  reason?: string,
  unitCost?: number,
  actorId?: string
): Promise<number> => {
  const itemDoc = doc(db, "items", itemId);
  const now = new Date().toISOString();

  const day = dayKeyOf(now);
  const totalsRef = statsDoc(ownerId);
  const dayRef = dayDoc(ownerId, day);

  const resultingQuantity = await runTransaction(db, async (tx) => {
    // All reads first (Firestore requires reads before writes in a transaction).
    const snap = await tx.get(itemDoc);
    if (!snap.exists()) {
      throw new Error("Item no longer exists.");
    }
    const totalsSnap = await tx.get(totalsRef);
    const daySnap = await tx.get(dayRef);

    const current = (snap.data().quantity as number) ?? 0;
    const currentCost = (snap.data().cost as number) ?? 0;
    const next = current + change;
    if (next < 0) {
      throw new Error("Not enough stock for this movement.");
    }

    // Receipts with a unit cost move the item to the weighted average cost.
    // Issues and counts keep the current average.
    let nextCost = currentCost;
    if (change > 0 && unitCost !== undefined && Number.isFinite(unitCost) && unitCost >= 0) {
      nextCost = next > 0 ? Math.round(((current * currentCost + change * unitCost) / next) * 100) / 100 : unitCost;
      tx.update(itemDoc, { quantity: next, cost: nextCost, lastUpdated: now });
    } else {
      tx.update(itemDoc, { quantity: next, lastUpdated: now });
    }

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
      ...(unitCost !== undefined && change > 0 ? { unitCost, costAfter: nextCost } : {}),
      ...(actorId ? { actorId } : {}),
    };
    tx.set(newTx, transaction);

    const inUnits = change > 0 ? change : 0;
    const outUnits = change < 0 ? -change : 0;
    const t = totalsSnap.data() ?? {};
    tx.set(
      totalsRef,
      {
        totalIn: ((t.totalIn as number) ?? 0) + inUnits,
        totalOut: ((t.totalOut as number) ?? 0) + outUnits,
        totalMovements: ((t.totalMovements as number) ?? 0) + 1,
      },
      { merge: true }
    );
    const d = daySnap.data() ?? {};
    tx.set(
      dayRef,
      {
        day,
        in: ((d.in as number) ?? 0) + inUnits,
        out: ((d.out as number) ?? 0) + outUnits,
        movements: ((d.movements as number) ?? 0) + 1,
      },
      { merge: true }
    );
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
  max = TRANSACTION_HISTORY_LIMIT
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

/** Live all-time movement totals for the owner (exact, not capped). */
export const subscribeToMovementTotals = (
  ownerId: string,
  onData: (t: MovementTotals) => void,
  onError?: (err: Error) => void
): Unsubscribe =>
  onSnapshot(
    statsDoc(ownerId),
    (snap) => {
      const d = snap.data() ?? {};
      onData({
        totalIn: (d.totalIn as number) ?? 0,
        totalOut: (d.totalOut as number) ?? 0,
        totalMovements: (d.totalMovements as number) ?? 0,
      });
    },
    (err) => onError?.(err)
  );

/** Live per-day totals on or after `sinceDay` (yyyy-mm-dd). */
export const subscribeToDayStats = (
  ownerId: string,
  sinceDay: string,
  onData: (days: DayStats[]) => void,
  onError?: (err: Error) => void
): Unsubscribe => {
  const q = query(collection(db, "stats", ownerId, "days"), where("day", ">=", sinceDay));
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs.map((d) => {
          const v = d.data();
          return { day: (v.day as string) ?? d.id, in: (v.in as number) ?? 0, out: (v.out as number) ?? 0, movements: (v.movements as number) ?? 0 };
        })
      ),
    (err) => onError?.(err)
  );
};

/**
 * One-time backfill for accounts that existed before stored totals.
 * Builds the totals and per-day documents from the full transaction history.
 */
export const backfillMovementStats = async (ownerId: string): Promise<void> => {
  const existing = await getDocs(query(txRef, where("ownerId", "==", ownerId)));
  let totalIn = 0;
  let totalOut = 0;
  const days = new Map<string, { in: number; out: number; movements: number }>();
  existing.forEach((d) => {
    const t = d.data() as StockTransaction;
    const inUnits = t.change > 0 ? t.change : 0;
    const outUnits = t.change < 0 ? -t.change : 0;
    totalIn += inUnits;
    totalOut += outUnits;
    const key = dayKeyOf(t.createdAt);
    const cur = days.get(key) ?? { in: 0, out: 0, movements: 0 };
    cur.in += inUnits;
    cur.out += outUnits;
    cur.movements += 1;
    days.set(key, cur);
  });
  await setDoc(statsDoc(ownerId), { totalIn, totalOut, totalMovements: existing.size, backfilledAt: new Date().toISOString() }, { merge: true });
  const entries = Array.from(days.entries());
  for (let i = 0; i < entries.length; i += 400) {
    const batch = writeBatch(db);
    for (const [key, v] of entries.slice(i, i + 400)) {
      batch.set(dayDoc(ownerId, key), { day: key, ...v }, { merge: true });
    }
    await batch.commit();
  }
};

/** Whether the owner already has stored totals (used to decide on backfill). */
export const hasMovementTotals = async (ownerId: string): Promise<boolean> => {
  const snap = await getDoc(statsDoc(ownerId));
  return snap.exists();
};
