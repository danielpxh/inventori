import { NewInventoryItem } from "../types";

/**
 * Deterministic sample inventory for testing and demos.
 * Same seed → same items, so repeated runs produce identical data.
 */

const CATEGORIES = [
  "Electronics", "Groceries", "Beverages", "Stationery", "Hardware",
  "Cleaning", "Apparel", "Personal Care", "Tools", "Packaging",
];

const LOCATIONS = ["Warehouse A", "Warehouse B", "Shelf 1", "Shelf 2", "Shelf 3", "Cold Room", "Back Store"];

const SUPPLIERS = [
  "Northwind Trading", "Contoso Supplies", "Fabrikam Wholesale", "Adventure Works",
  "Litware Imports", "Tailspin Distributors", "Proseware Ltd", "Wingtip Goods",
];

const UNITS = ["pcs", "box", "kg", "g", "L", "mL", "pack", "set"];

const NOUNS: Record<string, string[]> = {
  Electronics: ["USB-C Cable", "Power Bank", "HDMI Adapter", "Wireless Mouse", "LED Bulb", "Surge Protector", "Earbuds", "SD Card"],
  Groceries: ["Basmati Rice", "Rolled Oats", "Olive Oil", "Canned Tomatoes", "Brown Sugar", "Lentils", "Pasta", "Peanut Butter"],
  Beverages: ["Sparkling Water", "Orange Juice", "Green Tea", "Cola", "Coffee Beans", "Coconut Water", "Energy Drink"],
  Stationery: ["Ballpoint Pen", "A4 Notebook", "Sticky Notes", "Stapler", "Highlighter Set", "Paper Clips", "Envelopes"],
  Hardware: ["Hex Bolt M8", "Wood Screws", "Wall Anchor", "Door Hinge", "Padlock", "Cable Ties", "Hose Clamp"],
  Cleaning: ["Dish Soap", "Floor Cleaner", "Paper Towels", "Glass Spray", "Bin Liners", "Sponge Pack", "Disinfectant"],
  Apparel: ["Cotton T-Shirt", "Work Gloves", "Safety Vest", "Rain Jacket", "Wool Socks", "Cap"],
  "Personal Care": ["Hand Cream", "Shampoo", "Toothpaste", "Sunscreen", "Face Wipes", "Deodorant"],
  Tools: ["Claw Hammer", "Measuring Tape", "Utility Knife", "Screwdriver Set", "Spirit Level", "Pliers"],
  Packaging: ["Bubble Wrap", "Cardboard Box", "Packing Tape", "Mailer Bag", "Label Roll", "Pallet Wrap"],
};

/** Small seeded PRNG (mulberry32) so output is repeatable. */
const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const pick = <T,>(r: () => number, list: T[]): T => list[Math.floor(r() * list.length)];

const pad = (n: number, width = 4) => String(n).padStart(width, "0");

/** Build `count` realistic sample items (defaults to 300). */
export const buildSampleItems = (count = 300, seed = 42): NewInventoryItem[] => {
  const r = rng(seed);
  const now = new Date();
  const items: NewInventoryItem[] = [];

  for (let i = 0; i < count; i++) {
    const category = pick(r, CATEGORIES);
    const base = pick(r, NOUNS[category]);
    const variant = pick(r, ["Standard", "Premium", "Economy", "Bulk", "Mini", "Pro"]);
    const cost = Math.round((1 + r() * 60) * 100) / 100;
    const markup = 1.2 + r() * 0.8;
    const price = Math.round(cost * markup * 100) / 100;
    const minStock = Math.floor(r() * 20) + 1;

    // Spread stock across ok / low / out so every status shows up.
    const roll = r();
    let quantity: number;
    if (roll < 0.08) quantity = 0;
    else if (roll < 0.25) quantity = Math.max(1, Math.floor(r() * minStock) + 1);
    else quantity = minStock + Math.floor(r() * 120) + 1;

    const createdDaysAgo = Math.floor(r() * 365);
    const created = new Date(now.getTime() - createdDaysAgo * 86400000).toISOString();
    const updated = new Date(now.getTime() - Math.floor(r() * createdDaysAgo + 0) * 86400000).toISOString();

    items.push({
      name: `${base} ${variant}`,
      sku: `SKU-${category.slice(0, 3).toUpperCase()}-${pad(i + 1)}`,
      barcode: `890${pad(100000000 + i, 9)}`,
      quantity,
      location: pick(r, LOCATIONS),
      category,
      unit: pick(r, UNITS),
      supplier: pick(r, SUPPLIERS),
      price,
      cost,
      minStock,
      notes: r() < 0.2 ? "Sample item for testing." : "",
      createdAt: created,
      lastUpdated: updated,
    });
  }
  return items;
};
