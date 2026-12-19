export interface InventoryItem {
  id?: string;
  ownerId: string;
  name: string;
  sku: string;
  barcode: string;
  quantity: number;
  location: string;
  category: string;
  /** Unit of measure, e.g. "pcs", "kg", "box". */
  unit?: string;
  /** Supplier / vendor the item is bought from. */
  supplier?: string;
  /** Selling price per unit. */
  price: number;
  /** Cost/purchase price per unit. */
  cost: number;
  /** Low-stock threshold. Quantity at or below this is "low". */
  minStock: number;
  /** Optional remote image URL (Firebase Storage). */
  photoUrl?: string;
  notes?: string;
  createdAt: string;
  lastUpdated: string;
}

/** Shape used when creating an item (owner + id assigned by the system). */
export type NewInventoryItem = Omit<InventoryItem, "id" | "ownerId">;

/**
 * in     – goods received (+)
 * out    – goods issued / sold (-)
 * adjust – stock count correction (signed difference to the counted value)
 */
export type StockMovementType = "in" | "out" | "adjust";

export interface StockTransaction {
  id?: string;
  itemId: string;
  /** Denormalised so the activity log can show names without extra reads. */
  itemName?: string;
  ownerId: string;
  type: StockMovementType;
  /** Signed change applied to quantity (+ for in, - for out). */
  change: number;
  /** Resulting quantity after the change. */
  resultingQuantity: number;
  reason?: string;
  /** For receipts: the unit cost paid, and the item's average cost afterwards. */
  unitCost?: number;
  costAfter?: number;
  /** The user who recorded the movement (the workspace is ownerId). */
  actorId?: string;
  createdAt: string;
}

export type SortKey = "name" | "quantity" | "updated" | "value";
export type SortDirection = "asc" | "desc";

export type StockStatus = "out" | "low" | "ok";

export interface InventoryStats {
  totalItems: number;
  totalUnits: number;
  totalValue: number;
  totalCost: number;
  lowStockCount: number;
  outOfStockCount: number;
  potentialProfit: number;
}

export const UNIT_OPTIONS = ["pcs", "box", "kg", "g", "L", "mL", "pack", "set"];

/** True when an item is at or below its low-stock threshold (and threshold > 0). */
export const isLowStock = (item: InventoryItem): boolean =>
  item.minStock > 0 && item.quantity > 0 && item.quantity <= item.minStock;

export const isOutOfStock = (item: InventoryItem): boolean =>
  item.quantity <= 0;

export const stockStatus = (item: InventoryItem): StockStatus => {
  if (isOutOfStock(item)) return "out";
  if (isLowStock(item)) return "low";
  return "ok";
};

/** Suggested order quantity to bring an item back to twice its minimum. */
export const suggestedReorder = (item: InventoryItem): number => {
  const target = Math.max(item.minStock * 2, 1);
  return Math.max(target - item.quantity, 0);
};
