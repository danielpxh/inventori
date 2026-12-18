import { isLowStock, isOutOfStock, stockStatus, suggestedReorder, InventoryItem } from "../types";

const base: InventoryItem = {
  ownerId: "u1",
  name: "Widget",
  sku: "W-1",
  barcode: "",
  quantity: 10,
  location: "A1",
  category: "General",
  price: 5,
  cost: 2,
  minStock: 4,
  createdAt: "2026-01-01T00:00:00.000Z",
} as InventoryItem;

describe("stock status", () => {
  it("is ok above the threshold", () => expect(stockStatus({ ...base, quantity: 10 })).toBe("ok"));
  it("is low at or below the threshold but above zero", () => {
    expect(isLowStock({ ...base, quantity: 4 })).toBe(true);
    expect(stockStatus({ ...base, quantity: 4 })).toBe("low");
  });
  it("is out at zero", () => {
    expect(isOutOfStock({ ...base, quantity: 0 })).toBe(true);
    expect(stockStatus({ ...base, quantity: 0 })).toBe("out");
  });
  it("never reports low when minStock is 0", () => {
    expect(isLowStock({ ...base, minStock: 0, quantity: 1 })).toBe(false);
  });
});

describe("suggestedReorder", () => {
  it("tops up to twice the minimum", () => expect(suggestedReorder({ ...base, minStock: 5, quantity: 3 })).toBe(7));
  it("never suggests a negative amount", () => expect(suggestedReorder({ ...base, minStock: 1, quantity: 50 })).toBe(0));
});
