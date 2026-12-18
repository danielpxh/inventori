import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  useMemo,
  useCallback,
} from "react";
import {
  InventoryItem,
  NewInventoryItem,
  InventoryStats,
  SortKey,
  SortDirection,
  StockMovementType,
  StockTransaction,
  isLowStock,
  isOutOfStock,
} from "../types";
import {
  subscribeToItems,
  subscribeToTransactions,
  subscribeToMovementTotals,
  subscribeToDayStats,
  backfillMovementStats,
  hasMovementTotals,
  MovementTotals,
  DayStats,
  addItemDb,
  updateItemDb,
  deleteItemDb,
  applyStockMovement,
  subscribeToItemHistory,
} from "../services/itemService";
import { AuthContext } from "./AuthContext";
import { Unsubscribe } from "firebase/firestore";
import { Membership, WorkspaceRole, subscribeToMembership } from "../services/workspace";

/** Quick filter applied on the inventory list. */
export type StatusFilter = "all" | "low" | "out";

interface InventoryContextProps {
  /** Workspace the data belongs to (the owner's uid). */
  workspaceId: string;
  /** Your role in this workspace. Owners and staff can edit; viewers cannot. */
  workspaceRole: WorkspaceRole;
  canEdit: boolean;
  items: InventoryItem[];
  transactions: StockTransaction[];
  /** Exact all-time movement totals (not capped by the history limit). */
  movementTotals: MovementTotals;
  /** Per-day movement totals for the last 31 days. */
  dayStats: DayStats[];
  loading: boolean;
  error: string | null;

  // search / sort / filter state (shared across screens)
  search: string;
  setSearch: (value: string) => void;
  sortKey: SortKey;
  setSortKey: (key: SortKey) => void;
  sortDirection: SortDirection;
  setSortDirection: (dir: SortDirection) => void;
  categoryFilter: string | null;
  setCategoryFilter: (category: string | null) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (value: StatusFilter) => void;

  // derived data
  visibleItems: InventoryItem[];
  categories: string[];
  suppliers: string[];
  stats: InventoryStats;
  lowStockItems: InventoryItem[];
  outOfStockItems: InventoryItem[];

  // mutations
  addItem: (item: NewInventoryItem) => Promise<string>;
  updateItem: (id: string, item: Partial<InventoryItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  adjustStock: (
    itemId: string,
    type: StockMovementType,
    change: number,
    reason?: string,
    unitCost?: number
  ) => Promise<number>;
  subscribeHistory: (
    itemId: string,
    onData: (txns: StockTransaction[]) => void
  ) => Unsubscribe;

  getItemById: (id: string) => InventoryItem | undefined;
  barcodeInUse: (barcode: string, exceptId?: string) => boolean;
}

export const InventoryContext = createContext<InventoryContextProps>(
  {} as InventoryContextProps
);

export const InventoryProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { user } = useContext(AuthContext);
  // undefined = still loading, null = no membership (you own your workspace).
  const [membership, setMembership] = useState<Membership | null | undefined>(undefined);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [movementTotals, setMovementTotals] = useState<MovementTotals>({ totalIn: 0, totalOut: 0, totalMovements: 0 });
  const [dayStats, setDayStats] = useState<DayStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Your membership decides which workspace you see. Owners see their own.
  useEffect(() => {
    if (!user) {
      setMembership(undefined);
      return;
    }
    return subscribeToMembership(user.uid, setMembership);
  }, [user]);

  const workspaceId = user ? (membership?.workspaceId ?? user.uid) : "";
  const workspaceRole: WorkspaceRole = membership ? membership.role : "owner";
  const canEdit = workspaceRole === "owner" || workspaceRole === "staff";
  const isOwner = !!user && workspaceId === user.uid;

  // Real-time subscriptions scoped to the current workspace.
  useEffect(() => {
    if (!user || membership === undefined) {
      setItems([]);
      setTransactions([]);
      setMovementTotals({ totalIn: 0, totalOut: 0, totalMovements: 0 });
      setDayStats([]);
      setLoading(membership === undefined && !!user);
      return;
    }
    setLoading(true);
    setError(null);
    const unsubItems = subscribeToItems(
      workspaceId,
      (next) => {
        setItems(next);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );
    const unsubTx = subscribeToTransactions(
      workspaceId,
      setTransactions,
      (err) => setError(err.message)
    );
    const unsubTotals = subscribeToMovementTotals(workspaceId, setMovementTotals, (err) => setError(err.message));
    const since = new Date(Date.now() - 31 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    const unsubDays = subscribeToDayStats(workspaceId, since, setDayStats, (err) => setError(err.message));
    // Build totals for accounts created before they were stored (owner only, runs once).
    if (isOwner) {
      hasMovementTotals(workspaceId)
        .then((has) => {
          if (!has) return backfillMovementStats(workspaceId);
        })
        .catch((err) => setError(err.message));
    }
    return () => {
      unsubItems();
      unsubTx();
      unsubTotals();
      unsubDays();
    };
  }, [user, workspaceId, membership, isOwner]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => i.category && set.add(i.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const suppliers = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => i.supplier && set.add(i.supplier));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    let result = items.filter((item) => {
      if (categoryFilter && item.category !== categoryFilter) return false;
      if (statusFilter === "low" && !isLowStock(item)) return false;
      if (statusFilter === "out" && !isOutOfStock(item)) return false;
      if (!term) return true;
      return (
        item.name.toLowerCase().includes(term) ||
        item.sku.toLowerCase().includes(term) ||
        item.barcode.toLowerCase().includes(term) ||
        (item.location ?? "").toLowerCase().includes(term) ||
        (item.category ?? "").toLowerCase().includes(term) ||
        (item.supplier ?? "").toLowerCase().includes(term)
      );
    });

    const dir = sortDirection === "asc" ? 1 : -1;
    result = [...result].sort((a, b) => {
      switch (sortKey) {
        case "quantity":
          return (a.quantity - b.quantity) * dir;
        case "value":
          return (a.quantity * a.price - b.quantity * b.price) * dir;
        case "updated":
          return (
            (new Date(a.lastUpdated).getTime() -
              new Date(b.lastUpdated).getTime()) *
            dir
          );
        case "name":
        default:
          return a.name.localeCompare(b.name) * dir;
      }
    });
    return result;
  }, [items, search, categoryFilter, statusFilter, sortKey, sortDirection]);

  const lowStockItems = useMemo(
    () => items.filter((i) => isLowStock(i)),
    [items]
  );
  const outOfStockItems = useMemo(
    () => items.filter((i) => isOutOfStock(i)),
    [items]
  );

  const stats = useMemo<InventoryStats>(() => {
    return items.reduce<InventoryStats>(
      (acc, item) => {
        acc.totalItems += 1;
        acc.totalUnits += item.quantity;
        acc.totalValue += item.quantity * (item.price || 0);
        acc.totalCost += item.quantity * (item.cost || 0);
        acc.potentialProfit +=
          item.quantity * ((item.price || 0) - (item.cost || 0));
        if (isOutOfStock(item)) acc.outOfStockCount += 1;
        else if (isLowStock(item)) acc.lowStockCount += 1;
        return acc;
      },
      {
        totalItems: 0,
        totalUnits: 0,
        totalValue: 0,
        totalCost: 0,
        lowStockCount: 0,
        outOfStockCount: 0,
        potentialProfit: 0,
      }
    );
  }, [items]);

  const addItem = async (item: NewInventoryItem) => {
    if (!user) throw new Error("Not signed in.");
    if (!canEdit) throw new Error("You can view this inventory but not change it.");
    return addItemDb(item, workspaceId);
  };

  const updateItem = async (id: string, data: Partial<InventoryItem>) => {
    await updateItemDb(id, data);
  };

  const deleteItem = async (id: string) => {
    if (!canEdit) throw new Error("You can view this inventory but not change it.");
    await deleteItemDb(id);
  };

  const adjustStock = async (
    itemId: string,
    type: StockMovementType,
    change: number,
    reason?: string,
    unitCost?: number
  ) => {
    if (!user) throw new Error("Not signed in.");
    if (!canEdit) throw new Error("You can view this inventory but not change it.");
    return applyStockMovement(itemId, workspaceId, type, change, reason, unitCost, user.uid);
  };

  const subscribeHistory = useCallback(
    (itemId: string, onData: (txns: StockTransaction[]) => void) => {
      if (!user) return () => {};
      return subscribeToItemHistory(workspaceId, itemId, onData);
    },
    [user, workspaceId]
  );

  // Indexes are rebuilt once per items change, so lookups are O(1) instead of a scan.
  const itemsById = useMemo(() => new Map(items.map((i) => [i.id ?? "", i] as const)), [items]);
  const idsByBarcode = useMemo(() => {
    const index = new Map<string, string[]>();
    for (const i of items) {
      if (!i.barcode) continue;
      const list = index.get(i.barcode) ?? [];
      list.push(i.id ?? "");
      index.set(i.barcode, list);
    }
    return index;
  }, [items]);

  const getItemById = useCallback((id: string) => itemsById.get(id), [itemsById]);

  const barcodeInUse = useCallback(
    (barcode: string, exceptId?: string) =>
      (idsByBarcode.get(barcode) ?? []).some((id) => id !== exceptId),
    [idsByBarcode]
  );

  return (
    <InventoryContext.Provider
      value={{
        workspaceId,
        workspaceRole,
        canEdit,
        items,
        transactions,
        movementTotals,
        dayStats,
        loading,
        error,
        search,
        setSearch,
        sortKey,
        setSortKey,
        sortDirection,
        setSortDirection,
        categoryFilter,
        setCategoryFilter,
        statusFilter,
        setStatusFilter,
        visibleItems,
        categories,
        suppliers,
        stats,
        lowStockItems,
        outOfStockItems,
        addItem,
        updateItem,
        deleteItem,
        adjustStock,
        subscribeHistory,
        getItemById,
        barcodeInUse,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => useContext(InventoryContext);
