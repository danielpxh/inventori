import { InventoryItem } from "../types";

/** Format a number as currency. Defaults to USD-style with 2 decimals. */
export const formatCurrency = (value: number, symbol = "$"): string => {
  const safe = Number.isFinite(value) ? value : 0;
  return `${symbol}${safe.toFixed(2)}`;
};

/** Format an ISO date string into a short human-readable date/time. */
export const formatDate = (iso?: string): string => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
};

/** Escape a single CSV field per RFC 4180. */
const csvField = (value: unknown): string => {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
};

/** Build an RFC 4180 CSV document from inventory items. */
export const itemsToCsv = (items: InventoryItem[]): string => {
  const headers = [
    "name",
    "sku",
    "barcode",
    "category",
    "quantity",
    "minStock",
    "price",
    "cost",
    "location",
    "notes",
    "lastUpdated",
  ];
  const rows = items.map((i) =>
    [
      i.name,
      i.sku,
      i.barcode,
      i.category,
      i.quantity,
      i.minStock,
      i.price,
      i.cost,
      i.location,
      i.notes ?? "",
      i.lastUpdated,
    ]
      .map(csvField)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
};
