export interface InventoryItem {
  id?: string;
  ownerId: string;
  name: string;
  sku: string;
  barcode: string;
  quantity: number;
  location: string;
  lastUpdated: string;
}
