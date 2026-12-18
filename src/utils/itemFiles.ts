import { InventoryItem, NewInventoryItem } from "../types";

/** Fields that are stored per item in a JSON file (no id or ownerId). */
const FIELDS = [
  "name", "sku", "barcode", "quantity", "location", "category", "unit",
  "supplier", "price", "cost", "minStock", "photoUrl", "notes", "createdAt", "lastUpdated",
] as const;

/** Strip ids and owner so items can be exported and re-imported on any account. */
export const itemsToJson = (items: InventoryItem[]): NewInventoryItem[] =>
  items.map((item) => {
    const out: Record<string, unknown> = {};
    for (const key of FIELDS) {
      if (item[key] !== undefined) out[key] = item[key];
    }
    return out as NewInventoryItem;
  });

/**
 * Validate and normalise rows read from a JSON file.
 * Rows missing a name are skipped. Returns the valid items and the number skipped.
 */
export const parseItemsJson = (raw: unknown): { items: NewInventoryItem[]; skipped: number } => {
  if (!Array.isArray(raw)) throw new Error("The file must contain a JSON array of items.");
  const now = new Date().toISOString();
  const items: NewInventoryItem[] = [];
  let skipped = 0;
  for (const row of raw as Record<string, unknown>[]) {
    if (!row || typeof row.name !== "string" || !row.name.trim()) {
      skipped++;
      continue;
    }
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
    const str = (v: unknown) => (typeof v === "string" ? v : "");
    const item: NewInventoryItem = {
      name: row.name.trim(),
      sku: str(row.sku),
      barcode: str(row.barcode),
      quantity: Math.max(0, Math.floor(num(row.quantity))),
      location: str(row.location),
      category: str(row.category),
      unit: str(row.unit) || "pcs",
      supplier: str(row.supplier),
      price: num(row.price),
      cost: num(row.cost),
      minStock: Math.max(0, Math.floor(num(row.minStock))),
      notes: str(row.notes),
      createdAt: str(row.createdAt) || now,
      lastUpdated: str(row.lastUpdated) || now,
    };
    // Firestore rejects undefined values, so only set optional fields when present.
    if (typeof row.photoUrl === "string" && row.photoUrl) item.photoUrl = row.photoUrl;
    items.push(item);
  }
  return { items, skipped };
};

/** Web only: save a JSON file to the user's downloads. */
export const downloadJson = (filename: string, data: unknown): void => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** Web only: let the user pick a JSON file and return its parsed contents. */
export const pickJsonFile = (): Promise<unknown> =>
  new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return reject(new Error("No file selected."));
      try {
        resolve(JSON.parse(await file.text()));
      } catch {
        reject(new Error("That file is not valid JSON."));
      }
    };
    input.click();
  });
