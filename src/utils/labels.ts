import JsBarcode from "jsbarcode";
import { InventoryItem } from "../types";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

/**
 * Draw a Code 128 barcode as SVG markup. Returns null if the value can't be encoded
 * (Code 128 covers printable ASCII only).
 */
const barcodeSvg = (value: string): string | null => {
  try {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    JsBarcode(svg, value, { format: "CODE128", width: 1.6, height: 48, displayValue: true, fontSize: 12, margin: 4 });
    return svg.outerHTML;
  } catch {
    return null;
  }
};

/**
 * Web only: open a print page with one label per product and start printing.
 * Uses the barcode if there is one, otherwise the SKU. Returns how many labels were made
 * and how many products were skipped.
 */
export const printLabels = (items: InventoryItem[]): { printed: number; skipped: number } => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    throw new Error("Label printing works in the web app.");
  }
  let skipped = 0;
  const labels: string[] = [];
  for (const item of items) {
    const value = (item.barcode || item.sku || "").trim();
    const svg = value ? barcodeSvg(value) : null;
    if (!svg) {
      skipped += 1;
      continue;
    }
    labels.push(
      `<div class="label"><div class="name">${escapeHtml(item.name)}</div>${svg}` +
        `<div class="meta">${escapeHtml(item.sku || "")}${item.location ? " · " + escapeHtml(item.location) : ""}</div></div>`
    );
  }
  if (labels.length === 0) return { printed: 0, skipped };

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Labels</title><style>
    body { font-family: Arial, sans-serif; margin: 8mm; }
    .grid { display: grid; grid-template-columns: repeat(3, 62mm); gap: 4mm; }
    .label { border: 1px dashed #999; padding: 3mm; text-align: center; break-inside: avoid; }
    .name { font-size: 10pt; font-weight: 700; margin-bottom: 1mm; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .meta { font-size: 8pt; color: #444; margin-top: 1mm; }
    svg { max-width: 100%; height: auto; }
    @media print { .label { border-color: #ddd; } }
  </style></head><body><div class="grid">${labels.join("")}</div></body></html>`;

  const win = window.open("", "_blank");
  if (!win) throw new Error("Allow pop-ups for this site to print labels.");
  win.document.write(html);
  win.document.close();
  win.focus();
  win.print();
  return { printed: labels.length, skipped };
};
