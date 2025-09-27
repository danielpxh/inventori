export interface InventoryItem {
  id?: string;
  name: string;
  sku: string;
  barcode: string;
  quantity: number;
  location: string;
  lastUpdated: string;
}
