import { InventoryItem, StockTransaction } from "../types";

/** Format a number as money with the given currency symbol. */
export const formatCurrency = (value: number, symbol = "$"): string => {
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${safe < 0 ? "-" : ""}${symbol}${abs}`;
};

/** Plain number with thousands separators, no decimals. */
export const formatNumber = (value: number): string =>
  (Number.isFinite(value) ? value : 0).toLocaleString("en-US");

/** Full date and time, e.g. "18 Dec 2026, 14:05". */
export const formatDate = (iso?: string): string => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/** Short date only, e.g. "18 Dec 2026". */
export const formatShortDate = (iso?: string): string => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/** Relative time, e.g. "5m ago", "3h ago", "2d ago". Falls back to a date. */
export const timeAgo = (iso?: string): string => {
  if (!iso) return "—";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const diff = Math.max(0, Date.now() - t);
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return formatShortDate(iso);
};

/** Escape a single CSV field per RFC 4180. */
const csvField = (value: unknown): string => {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
};

const toCsv = (headers: string[], rows: unknown[][]): string =>
  [
    headers.join(","),
    ...rows.map((r) => r.map(csvField).join(",")),
  ].join("\n");

/** Build an RFC 4180 CSV document from inventory items. */
export const itemsToCsv = (items: InventoryItem[]): string =>
  toCsv(
    [
      "name",
      "sku",
      "barcode",
      "category",
      "supplier",
      "quantity",
      "unit",
      "minStock",
      "price",
      "cost",
      "stockValue",
      "location",
      "notes",
      "lastUpdated",
    ],
    items.map((i) => [
      i.name,
      i.sku,
      i.barcode,
      i.category,
      i.supplier ?? "",
      i.quantity,
      i.unit ?? "",
      i.minStock,
      i.price,
      i.cost,
      (i.quantity * (i.price || 0)).toFixed(2),
      i.location,
      i.notes ?? "",
      i.lastUpdated,
    ])
  );

/** CSV of stock movements (activity log). */
export const transactionsToCsv = (txns: StockTransaction[]): string =>
  toCsv(
    ["createdAt", "item", "type", "change", "resultingQuantity", "reason"],
    txns.map((t) => [
      t.createdAt,
      t.itemName ?? t.itemId,
      t.type,
      t.change,
      t.resultingQuantity,
      t.reason ?? "",
    ])
  );

/** Reorder list: items that are low or out, with the suggested order qty. */
export const reorderToCsv = (
  rows: { item: InventoryItem; order: number }[]
): string =>
  toCsv(
    ["name", "sku", "supplier", "onHand", "minStock", "suggestedOrder"],
    rows.map(({ item, order }) => [
      item.name,
      item.sku,
      item.supplier ?? "",
      item.quantity,
      item.minStock,
      order,
    ])
  );
