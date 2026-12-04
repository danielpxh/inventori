export interface InventoryItem {
  id?: string;
  ownerId: string;
  name: string;
  sku: string;
  barcode: string;
  quantity: number;
  location: string;
  category: string;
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

export type StockMovementType = "in" | "out" | "adjust";

export interface StockTransaction {
  id?: string;
  itemId: string;
  ownerId: string;
  type: StockMovementType;
  /** Signed change applied to quantity (+ for in, - for out). */
  change: number;
  /** Resulting quantity after the change. */
  resultingQuantity: number;
  reason?: string;
  createdAt: string;
}

export type SortKey = "name" | "quantity" | "updated" | "value";
export type SortDirection = "asc" | "desc";

export interface InventoryStats {
  totalItems: number;
  totalUnits: number;
  totalValue: number;
  totalCost: number;
  lowStockCount: number;
  outOfStockCount: number;
}

/** True when an item is at or below its low-stock threshold (and threshold > 0). */
export const isLowStock = (item: InventoryItem): boolean =>
  item.minStock > 0 && item.quantity <= item.minStock;

export const isOutOfStock = (item: InventoryItem): boolean =>
  item.quantity <= 0;
