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

/** Split CSV text into rows of cells. Handles quoted cells and commas inside quotes. */
export const parseCsv = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
};

/**
 * Convert CSV text to item rows. The first line is the header; column names are matched
 * case-insensitively, so "Min Stock" and "minstock" both work.
 */
export const csvToRows = (text: string): Record<string, unknown>[] => {
  const [header, ...body] = parseCsv(text);
  if (!header) return [];
  const keys = header.map((h) => h.toLowerCase().replace(/[^a-z]/g, ""));
  const map: Record<string, string> = {
    name: "name", sku: "sku", barcode: "barcode", quantity: "quantity", qty: "quantity",
    location: "location", category: "category", unit: "unit", supplier: "supplier",
    price: "price", sellingprice: "price", cost: "cost", unitcost: "cost",
    minstock: "minStock", reorderlevel: "minStock", notes: "notes", note: "notes",
  };
  return body.map((cells) => {
    const obj: Record<string, unknown> = {};
    keys.forEach((k, idx) => {
      const field = map[k];
      if (!field) return;
      const raw = cells[idx] ?? "";
      obj[field] = ["quantity", "price", "cost", "minStock"].includes(field) && raw !== "" ? Number(raw) : raw;
    });
    return obj;
  });
};

/** Web only: let the user pick a JSON or CSV file and return its name and text. */
export const pickImportFile = (): Promise<{ name: string; text: string }> =>
  new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json,text/csv,.csv";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return reject(new Error("No file selected."));
      try {
        resolve({ name: file.name, text: await file.text() });
      } catch {
        reject(new Error("Could not read that file."));
      }
    };
    input.click();
  });

/** Parse a picked file (JSON array or CSV) into item rows, ready for parseItemsJson. */
export const parseImportText = (name: string, text: string): unknown => {
  if (name.toLowerCase().endsWith(".csv")) return csvToRows(text);
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("That file is not valid JSON.");
  }
};
